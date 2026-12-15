// Comet Foal's base: a copy of the foal base (render/mobs/blankhoof.js), made 2026-12-15 by tools/studio/new-monster.mjs.
// Only this copy is worked on (its colours, face, dress hooks, palette options, moves): the base itself is never
// edited, so the bases stay clean for future monsters (the player's rule). The base's own notes follow.
// The hoofed base (2026-11-25): a blank chibi hoofed animal (a lamb, a pony foal, a kid goat) built
// for hoofed animals from the start, nothing carried over from any other base (the player: "NEVER
// reuse another base"); only the engine is shared (rig.js's springs). Drawn live like the other
// blank bases: one smooth shape over its bones, outlined only on its outer edge, in a soft plum ink.
//
// The body, side on, facing right (units: game px at scale 1, about the middle of the back; x
// forward, y down):
//   spine   two bones from the middle of the back, the loin (to the hips) and the withers (to the
//           shoulders), each turning on its own, so it arches (`arch`: the middle up, as it springs),
//           lifts its rump (`hipLift`), and turns whole about a point of its own: about the hind hips
//           as it rears up (`rear`) and grazes, about the shoulders as it bucks (`kick`)
//   body    a barrel: a deep chest, a round rump; the outline near the near legs follows their upper
//           bones, the withers rolling up on the topline as a forehoof takes the weight; the back lit,
//           the belly shaded softly between the legs (never at them, so no seam where a leg comes out)
//   legs    each a real three-bone leg: in front the shoulder, the elbow (bent back), the knee and the
//           fetlock; behind the hip, the stifle (bent forward), the hock and the fetlock; under the
//           fetlock a short pastern and a small hoof (split in two for the lamb and the kid, solid for
//           the foal). It walks (one hoof at a time: hind, fore on the same side, the other hind, the
//           other fore), trots (in diagonal pairs) and canters (three beats and a float) as its speed
//           rises, the step's phase taken from the distance walked so a hoof never slides; a planted
//           hoof stands flat, then peels off over its toe; lifted, a fore folds up at the knee and a
//           hind flexes at the hock, then reaches out to land heel first
//   head    big and round, a soft muzzle, faceless: a soft eye line, a centre line down the face, a
//           muzzle line, a nostril and a mouth line as guides only; it nods with the walk
//   ears    on springs, each rooted at its own base inside the head: the lamb's small flaps out to
//           the side, the foal's upright points, the kid's long drooping leaves; each flicks alone
//   extras  the foal's short mane ridge and tufted tail, the kid's horn nubs and short upturned
//           tail, the lamb's stub of a tail that wiggles; tails are chains of springs
// Moves (HOOF_MOVES): a headbutt (rocks back pawing, then charges head down), a buck (the weight
// thrown onto the forelegs, both hinds kicking out behind), rearing up (the forelegs paddling, then
// stamping down), the pronk (its signature: a frisky spring straight up on four stiff legs, twice,
// when pleased), jump, dash, dodge, hurt, knockdown. Poses (m.pose): stand, graze (head down to the
// ground, nibbling), lie (legs folded under, front end first), sleep (lying, the chin on the ground);
// a nap habit sleeps. Standing about: breathing, glances, ear flicks, a tail swish, weight shifts,
// now and then a head toss or pawing the ground.

import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { hold } from '../mobs/kidrig.js';
import { E } from '../mobs/kit.js';
import { OUTLINE, sprite } from '../pixel.js';

import { drawHeadArt, HEAD, SIZE } from './head.js';

const D2R = Math.PI / 180;
// (the Comet Foal's, 2026-12-15: a warm buttery coat that glows against the blue night ridge)
const C = { lt: '#fff8e8', base: '#fdeac6', sh: '#f4cfa2', deep: '#e2b088', guide: '#fdeac6', nose: '#b8735f', mouth: '#8e5248' };
// Her comet mane and tail, from the root out to the tip.
const COMET = ['#ffb27c', '#ff9aa8', '#c79be8', '#9cc6ff', '#dff4ff'];
const PLASTER = { base: '#ffa9b4', pad: '#ffd3d6', edge: '#d9788a' };

// ---------- Small maths of its own ----------
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => {
  const v = u < 0 ? 0 : u > 1 ? 1 : u;
  return v * v * (3 - 2 * v);
};
const easeOut = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3;
const easeIn = (u) => clamp(u, 0, 1) ** 3;
const plus = (p, q) => [p[0] + q[0], p[1] + q[1]];
const minus = (p, q) => [p[0] - q[0], p[1] - q[1]];
const mid = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
const turn = ([x, y], r) => {
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [x * c - y * s, x * s + y * c];
};
const frac = (v) => v - Math.floor(v);
const toRgb = (hex) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const blendHex = (p, q, u) => {
  const a = toRgb(p);
  const b = toRgb(q);
  return `#${a.map((v, i) => Math.round(lerp(v, b[i], u)).toString(16).padStart(2, '0')).join('')}`;
};
// (its ink: the game's outline lifted halfway to a dusty rose, landing on the soft rose-plum the
// game inks this lilac with (#7f6982), never near-black)
const INK = '#8a6272';
// (golden hooves)
const HOOF_N = '#f5bd4e';
const HOOF_F = '#d99a44';

// A closed smooth loop through `pts` (Catmull-Rom), `n` steps between each two; any extra numbers a
// point carries are eased along the loop with it.
function loop(pts, n) {
  const N = pts.length;
  const out = [];
  for (let i = 0; i < N; i++) {
    const a = pts[(i - 1 + N) % N];
    const b = pts[i];
    const c = pts[(i + 1) % N];
    const d = pts[(i + 2) % N];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push(b.map((_, k) => b[k] + 0.5 * t * (c[k] - a[k]) + t2 * (a[k] - 2.5 * b[k] + 2 * c[k] - 0.5 * d[k]) + t3 * (1.5 * b[k] - 0.5 * a[k] - 1.5 * c[k] + 0.5 * d[k])));
    }
  }
  return out;
}
const trace = (ctx, pts) => {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, pts[i][0], pts[i][1]);
  ctx.closePath();
};
// A soft tube through points: a disc at each and a band between each two (fill nonzero: one shape).
function tube(ctx, pts, wl, grow = 0) {
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    const r = Math.max(0.1, wl[i] / 2 + grow);
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, TAU);
    if (!i) continue;
    const [px, py] = pts[i - 1];
    const pr = Math.max(0.1, wl[i - 1] / 2 + grow);
    const l = Math.hypot(x - px, y - py) || 1;
    const nx = (py - y) / l;
    const ny = (x - px) / l;
    // (wound the same way as the discs, so where they overlap they add, never cancel)
    ctx.moveTo(px + nx * pr, py + ny * pr);
    ctx.lineTo(px - nx * pr, py - ny * pr);
    ctx.lineTo(x - nx * r, y - ny * r);
    ctx.lineTo(x + nx * r, y + ny * r);
    ctx.closePath();
  }
}
// Points down a chain of joints, `n` to a bone, the widths eased between joints and each bone slimmed
// a little in its middle (`slim`), so the knees, hocks and fetlocks read as soft knobs.
function bones(joints, widths, slim, n = 4) {
  const pts = [];
  const wl = [];
  for (let i = 0; i < joints.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const v = j / n;
      pts.push(mid(joints[i], joints[i + 1], v));
      wl.push(lerp(widths[i], widths[i + 1], ease(v)) * (1 - (slim[i] ?? 0) * Math.sin(Math.PI * v)));
    }
  }
  pts.push(joints[joints.length - 1]);
  wl.push(widths[widths.length - 1]);
  return [pts, wl];
}
const inside = (pts, [x, y]) => {
  let inn = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inn = !inn;
  }
  return inn;
};

// ---------- The animals ----------
// body: the outline from the top of the withers, back along the back, round the rump, along the
// belly and up the chest: [x, y, follows the near foreleg's upper arm, follows the near thigh, lifts
// with the withers]. fore / hind: the top joint (inside the body), each joint from the one before,
// the widths at each. hoof: its width and height, the fetlock's height off the ground, how far ahead
// of the fetlock it stands, split or solid. head: the skull and the shapes joined to it ([x, y, rx, ry,
// turn]) in the head's own frame, the face to the right; brow (where a butt lands), tip (the nose's
// lowest point), the guides. ears: the root of each inside the head, length, width, angle at rest
// (degrees, 0 forward, 90 down), how far they turn perked up or laid flat. tail: a chain of springs.
const LAMB = {
  name: 'Lamb',
  scale: 1,
  body: [
    [8.6, -6.8, 0, 0, 0.5], [4.6, -8.8, 0, 0, 1], [0, -9.3, 0, 0, 0.3], [-4.6, -9.1, 0, 0, 0], [-8.8, -8, 0, 0.1, 0], [-11.9, -5.2, 0, 0.3, 0],
    [-13.2, -1.2, 0, 0.55, 0], [-12.6, 2.9, 0, 0.8, 0], [-9.8, 6, 0, 0.85, 0], [-5.6, 7.1, 0, 0.35, 0], [-1, 7.3, 0, 0, 0], [3.4, 7.1, 0, 0, 0],
    [7, 6.5, 0.45, 0, 0], [9.9, 4.3, 0.75, 0, 0], [11.5, 0.8, 0.3, 0, 0], [11.3, -2.9, 0, 0, 0], [10.3, -5.3, 0, 0, 0],
  ],
  fore: { top: [6.6, 1.4], bones: [[-0.9, 3.5], [0.5, 3.5], [0.2, 2.6]], w: [6.6, 3.9, 3.1, 2.7] },
  hind: { top: [-8.4, 0.4], bones: [[2.6, 4], [-2.8, 3.6], [0.4, 3]], w: [9.6, 4.8, 3.1, 2.7] },
  far: [-1.6, -0.6],
  hoof: { w: 3.5, h: 2.4, up: 2.7, ahead: 0.5, split: true },
  neck: { base: [8.4, -4], len: 5.6, w: [7.4, 6.4], ang: -50 },
  head: {
    skull: [0, 0, 7.6, 7],
    more: [[4.9, 2.6, 4.5, 3.6, 0.5], [2.4, 4.4, 4.8, 3.1, 0.2]],
    brow: [5.4, -4.6],
    tip: [7.2, 6.2],
    nose: [8.5, 3.4],
    eye: [[0.4, -0.3], [3.2, -1.5], [6, -0.2]],
    centre: [[4.4, -6.2], [7.4, -2], [8.8, 2.8]],
    muzzle: [[4.6, 0.6], [3.8, 3.2], [4.8, 6]],
  },
  ears: { kind: 'flap', near: [-3.4, -2.2], far: [-4.6, -3.8], len: 7.2, wid: 3.8, ang: 168, perk: 22, flat: -30 },
  tail: { kind: 'stub', root: [-12.4, -3.4], segs: [2.2, 2.1, 1.9], w: [3.8, 3.5, 3.1, 2.6], ang: 108, curl: 6 },
  moves: ['headbutt', 'buck', 'rear'],
};
const FOAL = {
  name: 'Foal',
  scale: SIZE,
  body: [
    [8.2, -6.6, 0, 0, 0.5], [4.2, -8, 0, 0, 1], [0, -7.8, 0, 0, 0.3], [-4.2, -7.6, 0, 0, 0], [-8, -7.6, 0, 0.1, 0], [-10.9, -5.2, 0, 0.3, 0],
    [-11.9, -1.5, 0, 0.55, 0], [-11.3, 2.3, 0, 0.8, 0], [-8.8, 5, 0, 0.85, 0], [-5, 5.6, 0, 0.35, 0], [-1, 5, 0, 0, 0], [3, 5.4, 0, 0, 0],
    [6.6, 5.8, 0.45, 0, 0], [9.3, 3.8, 0.75, 0, 0], [10.7, 0.4, 0.3, 0, 0], [10.5, -3, 0, 0, 0], [9.7, -5.1, 0, 0, 0],
  ],
  fore: { top: [6.2, 1.2], bones: [[-1.1, 5.6], [0.6, 6.4], [0.2, 5.8]], w: [6.2, 3.5, 2.6, 2.2] },
  hind: { top: [-7.8, 0.4], bones: [[3.2, 6.2], [-4, 5.8], [0.6, 6.6]], w: [8.8, 4.3, 2.7, 2.2] },
  far: [-1.4, -0.6],
  hoof: { w: 3.6, h: 3, up: 3.3, ahead: 0.6, split: false },
  neck: { base: [6.6, -5.2], len: 9, w: [7, 5.6], ang: -56, mane: [2.6, 3.2, 2.4] },
  head: {
    // (her own: a bigger, rounder newborn's head with a short soft muzzle, head.js)
    skull: HEAD[0].slice(0, 4),
    more: HEAD.slice(1),
    brow: [5, -4.4],
    tip: [9.6, 7.6],
    nose: [10.6, 4.4],
    eye: [[0.2, -0.6], [3, -1.8], [5.6, -0.6]],
    centre: [[4, -5.6], [7.4, -0.8], [10.4, 3.6]],
    muzzle: [[6.6, 2], [6, 4.8], [7.2, 7.4]],
  },
  ears: { kind: 'point', near: [-1.6, -6], far: [-4, -5.8], len: 6.6, wid: 3.6, ang: -98, perk: 16, flat: -48 },
  tail: { kind: 'tuft', root: [-11.1, -4.4], segs: [3.2, 3.4, 3.4, 3.2, 3], w: [3, 4.4, 5.4, 4.8, 3.2, 0.8], ang: 146, curl: 7 },
  moves: ['tumble', 'sneeze', 'starKick'],
};
const GOATKID = {
  name: 'Kid goat',
  scale: 1,
  body: [
    [8.4, -6.4, 0, 0, 0.5], [4.2, -7.8, 0, 0, 1], [0, -7.6, 0, 0, 0.3], [-4.4, -7.2, 0, 0, 0], [-8.4, -7.6, 0, 0.1, 0], [-11.2, -5.3, 0, 0.3, 0],
    [-12, -1.7, 0, 0.55, 0], [-11.4, 2.1, 0, 0.8, 0], [-9, 4.8, 0, 0.85, 0], [-5.4, 5.2, 0, 0.35, 0], [-1.4, 4.4, 0, 0, 0], [2.8, 4.8, 0, 0, 0],
    [6.4, 5.6, 0.45, 0, 0], [9, 3.8, 0.75, 0, 0], [10.4, 0.6, 0.3, 0, 0], [10.2, -2.8, 0, 0, 0], [9.6, -4.9, 0, 0, 0],
  ],
  fore: { top: [6.2, 1.2], bones: [[-0.9, 4.6], [0.5, 5], [0.2, 4]], w: [5.8, 3.3, 2.5, 2.2] },
  hind: { top: [-8.2, 0.4], bones: [[3, 5], [-3.6, 4.8], [0.5, 4.6]], w: [8.2, 4.1, 2.6, 2.2] },
  far: [-1.5, -0.6],
  hoof: { w: 3.2, h: 2.4, up: 2.7, ahead: 0.5, split: true },
  neck: { base: [8.2, -4], len: 5.6, w: [6.4, 5], ang: -60 },
  head: {
    skull: [0, 0, 7.2, 6.6],
    more: [[5.8, 2.6, 4.8, 3, 0.45], [8.8, 4.4, 2.3, 2.1, 0], [2.4, 4.2, 4.8, 2.8, 0.25], [7.4, 6.2, 1.7, 1.4, 0]],
    brow: [4.6, -5],
    tip: [7.6, 7.4],
    nose: [9.8, 3.6],
    eye: [[0.4, -0.4], [3.2, -1.6], [5.8, -0.4]],
    centre: [[4.2, -6], [7.2, -1.6], [9.8, 3]],
    muzzle: [[5.6, 1.2], [5, 3.8], [6, 6.6]],
  },
  horns: { near: [1.2, -5.2], far: [-0.8, -5.8], len: 3.2, wid: 2.6, ang: -108 },
  ears: { kind: 'droop', near: [-3.8, -2.6], far: [-4.8, -4], len: 7.4, wid: 3.2, ang: 158, perk: 24, flat: -24 },
  tail: { kind: 'flag', root: [-11.4, -5.2], segs: [2.1, 2], w: [3, 2.7, 2.1], ang: -116, curl: -12 },
  moves: ['headbutt', 'rear', 'buck'],
};
export const HOOF_PRESETS = { lamb: LAMB, foal: FOAL, goatkid: GOATKID };
export const HOOF_KINDS = ['lamb', 'foal', 'goatkid'];

// ---------- The moves (x, hop in body heights; lift in px; angles in degrees; the rest 0..1) ----------
// pitch: + nose down; arch: + the middle of the back up; hipLift: + the rump up; neck, head: + down;
// ears: + perked, - laid back; tailUp: - raised; rear: up on its hind legs; kick: both hinds out
// behind (a buck); stiff: all four legs locked straight (the pronk); fly: legs stretched out (a leap);
// tuck: legs folded up (a jump); paw: the near forehoof scraping the ground.
export const HOOF_MOVES = {
  headbutt: {
    anticT: 0.32,
    keys: [
      [0, { x: -0.07, crouch: 0.28, pitch: -4, hipLift: -3, neck: 4, head: 22, ears: -0.7, paw: 1, tailUp: -12 }],
      [0.09, { x: 0.2, crouch: 0.1, pitch: 10, neck: 34, head: 44, ears: -1, fly: 0.3, tailUp: -34 }, 'out'],
      [0.15, { x: 0.23, crouch: 0.08, pitch: 11, neck: 36, head: 48, ears: -1, fly: 0.12, tailUp: -34 }, 'out'],
      [0.27, { x: 0.15, pitch: -3, neck: 2, head: 4, ears: -0.2, tailUp: -12 }, 'out'],
      [0.64, {}],
    ],
    spark: [0.15],
    sparkAt: 'brow',
    dust: [[0.05, 'hinds']],
  },
  buck: {
    anticT: 0.24,
    keys: [
      [0, { x: 0.03, crouch: 0.32, pitch: 4, neck: 12, head: 12, ears: -0.6 }],
      [0.11, { kick: 1, crouch: 0.12, neck: 18, head: 16, ears: -1, tailUp: -70 }, 'out'],
      [0.22, { kick: 0.82, crouch: 0.1, neck: 16, head: 14, ears: -1, tailUp: -60 }],
      [0.38, { kick: 0, crouch: 0.34, pitch: 2, neck: 6, head: 6, ears: -0.3, tailUp: -12 }, 'in'],
      [0.72, {}],
    ],
    spark: [0.11],
    sparkAt: 'hinds',
    dust: [[0.38, 'hinds']],
  },
  rear: {
    anticT: 0.26,
    keys: [
      [0, { crouch: 0.42, pitch: 5, neck: 8, head: 6, ears: 0.2 }],
      [0.24, { rear: 1, crouch: 0.22, neck: -18, head: -10, ears: -0.4, tailUp: -24 }, 'out'],
      [0.46, { rear: 0.94, crouch: 0.24, neck: -14, head: -6, ears: -0.6, tailUp: -20 }, 'io'],
      [0.6, { rear: 0, crouch: 0.36, pitch: 7, neck: 14, head: 12, ears: -1, tailUp: 0 }, 'in'],
      [0.96, {}],
    ],
    spark: [0.6],
    sparkAt: 'fores',
    dust: [[0.6, 'fores']],
  },
  // Its signature, when pleased: a spring straight up on four stiff legs, the back arched, then a
  // smaller second bounce.
  pronk: {
    anticT: 0.16,
    keys: [
      [0, { crouch: 0.55, pitch: 1, neck: 6, head: 4, ears: 0.3 }],
      [0.15, { hop: 0.42, stiff: 1, arch: 12, neck: 6, head: 16, ears: -0.2, tailUp: -40 }, 'out'],
      [0.29, { hop: 0.46, stiff: 1, arch: 14, neck: 4, head: 18, ears: -0.3, tailUp: -40 }, 'io'],
      [0.44, { hop: 0, stiff: 0.7, crouch: 0.4, arch: 4, neck: 8, head: 8, ears: 0.2, tailUp: -10 }, 'in'],
      [0.56, { hop: 0.24, stiff: 1, arch: 10, neck: 4, head: 14, ears: -0.2, tailUp: -40 }, 'out'],
      [0.68, { hop: 0, stiff: 0.6, crouch: 0.32, arch: 2, neck: 4, head: 4, ears: 0.3 }, 'in'],
      [1, {}],
    ],
    dust: [[0.47, 'all'], [0.7, 'all']],
    twinkle: [0.18, 0.58],
  },
  jump: {
    anticT: 0.16,
    keys: [
      [0, { crouch: 0.65, pitch: 3, ears: 0.4 }],
      [0.16, { hop: 0.58, crouch: 0, pitch: -14, fly: 0.7, ears: -0.3, tailUp: -30 }, 'out'],
      [0.32, { hop: 0.64, pitch: 0, fly: 0, tuck: 1, ears: 0 }, 'out'],
      [0.5, { hop: 0.03, pitch: 9, tuck: 0.2, ears: 0.2 }, 'in'],
      [0.56, { crouch: 0.5, pitch: 3 }, 'out'],
      [0.86, {}],
    ],
    dust: [[0, 'all'], [0.54, 'fores']],
  },
  dash: {
    anticT: 0.06,
    keys: [
      [0, { crouch: 0.3 }],
      [0.08, { x: 0.22, crouch: 0.14, pitch: 3, neck: 10, head: 6, fly: 0.8, ears: -1, tailUp: -40 }, 'out'],
      [0.3, { x: 0.26, crouch: 0.12, pitch: 2, neck: 8, fly: 0.6, ears: -1, tailUp: -40 }],
      [0.62, {}],
    ],
    lines: [0, 0.32],
    dust: [[0.02, 'hinds']],
  },
  dodge: {
    anticT: 0.06,
    keys: [
      [0, { crouch: 0.35 }],
      [0.12, { hop: 0.24, x: -0.22, pitch: -14, neck: -10, head: -8, ears: -1, tuck: 0.6, tailUp: -40 }, 'out'],
      [0.3, { x: -0.26, crouch: 0.4, pitch: 3, ears: -0.4 }, 'in'],
      [0.64, {}],
    ],
    dust: [[0.3, 'all']],
  },
  hurt: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.05, { x: -0.05, pitch: -8, crouch: 0.3, neck: -10, head: -12, ears: -1, tailUp: 20 }, 'out'],
      [0.2, { x: -0.05, pitch: -5, crouch: 0.25, neck: -6, head: -8, ears: -1, tailUp: 16 }],
      [0.56, {}],
    ],
  },
  knockdown: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.1, { x: -0.06, pitch: -12, neck: -12, head: -14, ears: -1 }, 'out'],
      [0.38, { lie: 1, x: -0.08, neck: 30, head: 20, ears: -1, tailUp: 20 }, 'in'],
      [0.46, { lie: 0.95, x: -0.08, neck: 24, head: 16, ears: -1, tailUp: 20 }, 'out'],
      [1.05, { lie: 1, x: -0.08, neck: 28, head: 20, ears: -0.9, tailUp: 16 }],
      [1.45, { lie: 0, crouch: 0.3, x: -0.04, ears: 0.2 }, 'io'],
      [1.75, {}],
    ],
    dust: [[0.38, 'body']],
  },
};
export const HOOF_SHOW = ['tumble', 'sneeze', 'starKick', 'headbutt', 'buck', 'rear', 'pronk', 'jump', 'dash', 'dodge', 'hurt', 'knockdown'];

// ---------- The Comet Foal's own three (2026-12-15) ----------
// In the field a monster's touch is the blow (world/world.js), so each reads from t = 0, the moment she's bumped; the
// first key is the wind-up, seen only in a dungeon's fights. `faces(t)`: her face through it.
// tumble   Clumsy Gallop: off she goes, stardust pouring off her, four strides... and her knees fold and she lands on
//          her nose; stars round her head; up again on trembling legs
HOOF_MOVES.tumble = {
  anticT: 0.32,
  keys: [
    [0, { x: -0.06, crouch: 0.3, pitch: -4, neck: -4, head: 6, ears: -0.6, paw: 1, tailUp: -14 }],
    [0.1, { x: 0.12, gallop: 1, crouch: 0.1, pitch: 3, neck: 8, head: 2, ears: -1, tailUp: -44 }, 'out'],
    [0.32, { x: 0.34, gallop: 1, crouch: 0.12, pitch: 5, neck: 10, head: 4, ears: -1, tailUp: -44 }, 'io'],
    [0.42, { x: 0.36, bow: 1, neck: 62, head: -6, ears: -1, tailUp: -60 }, 'in'],
    [0.5, { x: 0.36, bow: 0.84, neck: 54, head: -8, ears: -0.8, tailUp: -40 }, 'out'],
    [0.6, { x: 0.36, bow: 1, neck: 62, head: -6, ears: -0.7, tailUp: -20 }, 'io'],
    [0.98, { x: 0.36, bow: 0.96, neck: 58, head: -6, ears: -0.6, tailUp: -6 }],
    [1.2, { x: 0.34, crouch: 0.42, splay: 0.8, shake: 1, neck: 2, head: 4, ears: -0.3 }, 'io'],
    [1.42, { x: 0.22, crouch: 0.2, splay: 0.4, shake: 0.6, gallop: 0.22, neck: -4, head: -2 }, 'io'],
    [1.75, {}],
  ],
  trail: [0, 0.36],
  dizzy: [0.46, 1.16],
  dust: [[0.02, 'hinds'], [0.42, 'fores']],
  faces: (t) => (t < 0.34 ? 'brave' : t < 0.7 ? 'ouch' : t < 1.3 ? 'oops' : 'calm'),
};
// sneeze   Star Sneeze: bumped on the nose... ah... ah... CHOO: a burst of sparks, the push of it sliding her back on her
//          hooves; one last star left on her nose, swelling, pop
HOOF_MOVES.sneeze = {
  anticT: 0.4,
  keys: [
    [0, { neck: -6, head: -8, ears: 0.6, crouch: 0.08 }],
    [0.13, { x: -0.04, neck: -18, head: -24, ears: 1, crouch: 0.14, pitch: -5 }, 'out'],
    [0.2, { x: -0.04, neck: 20, head: 20, ears: -1, crouch: 0.36, pitch: 6, hipLift: 5, tailUp: -60 }, 'in'],
    [0.32, { x: -0.17, neck: 24, head: 24, ears: -1, crouch: 0.34, pitch: 4, hipLift: 3, tailUp: -40, splay: 0.4 }, 'out'],
    [0.56, { x: -0.16, neck: 4, head: 4, ears: -0.5, crouch: 0.2, splay: 0.4 }, 'io'],
    [1.0, { x: -0.12, neck: 2, head: 6, ears: -0.2, crouch: 0.1, splay: 0.2 }],
    [1.4, {}],
  ],
  choo: 0.19,
  drip: [0.5, 1.02],
  dust: [[0.24, 'all']],
  faces: (t) => (t < 0.16 ? 'ah' : t < 0.46 ? 'ouch' : t < 0.92 ? 'down' : t < 1.1 ? 'ouch' : 'happy'),
};
// starKick Shooting-star Kick: both hinds kick up a little star behind her; it sails up over her own head (she watches it
//          go, amazed) and comes down on you
HOOF_MOVES.starKick = {
  anticT: 0.28,
  keys: [
    [0, { x: 0.03, crouch: 0.34, pitch: 4, neck: 12, head: 10, ears: -0.6 }],
    [0.08, { x: 0.03, kick: 1, crouch: 0.12, neck: 12, head: 6, ears: -1, tailUp: -70 }, 'out'],
    [0.18, { x: 0.03, kick: 0.86, crouch: 0.1, neck: 2, head: -6, ears: -0.4, tailUp: -56 }],
    [0.34, { kick: 0, crouch: 0.3, neck: -8, head: -18, ears: 0.6, tailUp: -12 }, 'in'],
    [0.5, { crouch: 0.1, neck: -2, head: -2, ears: 0.8, tailUp: -20 }, 'io'],
    [0.9, { neck: -6, head: -6, ears: 0.6, tailUp: -24 }],
    [1.2, {}],
  ],
  comet: [0.06, 0.48],
  dust: [[0.34, 'hinds']],
  faces: (t) => (t < 0.1 ? 'brave' : t < 0.5 ? 'up' : 'happy'),
};
// ---------- Her life: idle acts, played while she rests between walks (data `rest`; world/mobs.js says how long,
// m.restUntil, so only one she has time to finish starts) ----------
//   skyTry    she looks up, crouches, wiggles her rump, and springs for the sky; down she comes, trembling; a sigh
//   plaster   she holds up her sore knee and blows on the plaster; better
//   wobble    her legs slide apart on their own, slower and wider... she catches herself, and stands very proud
//   noseStar  a tiny star drifts down and lands on her nose; she holds her breath; a puff sends it home, and she watches
const IDLE_LEN = { skyTry: 3.8, plaster: 3.5, wobble: 3.4, noseStar: 4.8 };
const IDLE_ORDER = ['skyTry', 'noseStar', 'plaster', 'wobble'];
// (rises over a..b, holds to c, gone by d)
const win = (u, a, b, c, d) => (u <= a || u >= d ? 0 : u < b ? ease((u - a) / (b - a)) : u <= c ? 1 : 1 - ease((u - c) / (d - c)));
// Her pose on top of her rest (o: x and hop in body heights); returns her face.
function idleAct(name, u, o) {
  const add = (k, p) => {
    if (k > 0) for (const c of Object.keys(p)) o[c] += p[c] * k;
  };
  if (name === 'skyTry') {
    add(win(u, 0, 0.5, 0.8, 1.2), { neck: -9, head: -19, ears: 0.5 });
    const kw = win(u, 0.8, 1.1, 1.45, 1.58);
    add(kw, { crouch: 0.55, hipLift: 7 + Math.sin(u * TAU * 3.4) * 5, x: Math.sin(u * TAU * 3.4) * 0.02, neck: 2, head: -10, ears: 0.6, tailUp: -24 });
    const ka = clamp((u - 1.54) / 0.56, 0, 1);
    if (ka > 0 && ka < 1) add(1, { hop: Math.sin(Math.PI * ka) * 0.3, pitch: lerp(-16, 8, ka), neck: -8, head: -10, ears: lerp(0.4, -0.8, ka), tailUp: -44 });
    const kl = win(u, 2.06, 2.14, 2.5, 3);
    add(kl, { crouch: 0.46, splay: 0.8, shake: 1, neck: 8, head: 6, ears: -0.6 });
    add(win(u, 2.8, 3.1, 3.4, 3.75), { neck: 12, head: 8, ears: -0.6, tailUp: 10 });
    return u < 1 ? 'up' : u < 1.56 ? 'brave' : u < 2.08 ? 'happy' : u < 2.8 ? 'oops' : u < 3.5 ? 'wobble' : 'calm';
  }
  if (name === 'plaster') {
    add(win(u, 0.1, 0.6, 2.5, 3), { offer: 1, neck: 30, head: 20, ears: -0.2, pitch: 3, crouch: 0.1 });
    for (const b of [1.1, 1.8]) add(win(u, b, b + 0.18, b + 0.4, b + 0.6), { head: 5, neck: 2 });
    add(win(u, 2.7, 2.95, 3.2, 3.45), { neck: -6, head: -6, ears: 0.5, tailUp: -20 });
    return u < 1.1 ? 'down' : u < 1.6 ? 'oops' : u < 1.8 ? 'down' : u < 2.3 ? 'oops' : u < 3.2 ? 'happy' : 'calm';
  }
  if (name === 'wobble') {
    const k = u < 1.7 ? ease(u / 1.7) : 1 - easeOut((u - 1.7) / 0.22);
    add(k, { splay: 1.5, crouch: 0.5, shake: 0.5 + k * 0.5, neck: -4, head: 4, ears: -0.7, tailUp: -30 });
    add(win(u, 1.9, 2.15, 2.9, 3.35), { neck: -12, head: -8, ears: 0.7, tailUp: -26 });
    return u < 0.5 ? 'calm' : u < 1.1 ? 'down' : u < 1.95 ? 'oops' : u < 3 ? 'happy' : 'calm';
  }
  // noseStar
  add(win(u, 0.1, 0.5, 1.1, 1.9), { neck: -7, head: -17, ears: 0.7 });
  add(win(u, 1.7, 1.95, 2.9, 3.1), { neck: 2, head: 2, ears: 0.3, crouch: 0.06 });
  add(win(u, 2.9, 3.16, 3.18, 3.3), { neck: -6, head: -10, ears: 0.8 });
  add(win(u, 3.18, 3.28, 3.32, 3.6), { neck: 8, head: 10, ears: -0.9 });
  add(win(u, 3.4, 3.8, 4.3, 4.75), { neck: -9, head: -19, ears: 0.5 });
  return u < 1.75 ? 'up' : u < 2.9 ? 'down' : u < 3.2 ? 'ah' : u < 3.45 ? 'ouch' : u < 4.2 ? 'up' : 'happy';
}
const ATTACKS = ['headbutt', 'buck', 'rear'];
const lastKey = (mv) => mv.keys[mv.keys.length - 1][0];
const EASES = { out: easeOut, in: easeIn, io: ease };
// A move's pose at time t (t < 0: easing from `base` into its first key by `antic`).
function keyPose(mv, t, antic, base) {
  const keys = mv.keys.map(([kt, p, e]) => [kt, { ...base, ...p }, e]);
  if (t < 0) {
    const out = {};
    const k = ease(antic);
    for (const c of Object.keys(base)) out[c] = lerp(base[c], keys[0][1][c], k);
    return out;
  }
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  if (i >= keys.length - 1) return { ...keys[keys.length - 1][1] };
  const [t0, p0] = keys[i];
  const [t1, p1, e] = keys[i + 1];
  const u = (EASES[e] ?? ease)(clamp((t - t0) / Math.max(1e-6, t1 - t0), 0, 1));
  const out = {};
  for (const c of Object.keys(p0)) out[c] = lerp(p0[c], p1[c], u);
  return out;
}
// (0..1 through `len` seconds after the latest of these moments, or -1)
const after = (moments, t, len) => {
  let k = -1;
  for (const m of moments ?? []) if (t >= m && t <= m + len) k = (t - m) / len;
  return k;
};

const CH = ['x', 'lift', 'hop', 'pitch', 'arch', 'hipLift', 'crouch', 'lie', 'sleep', 'graze', 'rear', 'kick', 'tuck', 'stiff', 'fly', 'neck', 'head', 'ears', 'tailUp', 'swish', 'paw', 'gallop', 'splay', 'shake', 'offer', 'bow'];
const NOTHING = () => sprite('rig|blankempty', () => ({ w: 1, h: 1, shapes: [], res: 1, bare: true }));

// ---------- The gaits: when each hoof leaves the ground, as a share of the stride ----------
// (a walk: hind, the fore on the same side, the other hind, the other fore; a trot in diagonal pairs,
// the hind a touch ahead; a canter on the near lead: the far hind, then the near hind with the far
// fore, then the near fore, then a float; the numbers chosen so each blends the short way round)
const WALK = { hindN: 0, foreN: 0.25, hindF: 0.5, foreF: 0.75 };
const TROT = { hindN: 0, foreN: 0.52, hindF: 0.5, foreF: 1.02 };
const CANTER = { hindN: 0.26, foreN: 0.52, hindF: 1, foreF: 1.3 };
const gaitPhase = (k, trot, run) => lerp(lerp(WALK[k], TROT[k], trot), CANTER[k], run);

// ---------- One rig for an animal ----------
function hoofRig(kind) {
  const P = HOOF_PRESETS[kind];
  const s = P.scale;
  const sc = (v) => v * s;
  const HF = P.hoof;
  const hw = sc(HF.w);
  const hh = sc(HF.h);
  const hup = sc(HF.up);
  const hx = sc(HF.ahead);
  // The four legs at rest.
  const LEGS = {};
  for (const [k, G, far] of [['hindF', P.hind, true], ['foreF', P.fore, true], ['hindN', P.hind, false], ['foreN', P.fore, false]]) {
    const top = far ? plus(G.top, P.far) : [...G.top];
    const js = [top];
    for (const b of G.bones) js.push(plus(js[js.length - 1], b));
    LEGS[k] = {
      k,
      hind: k.startsWith('hind'),
      far,
      top,
      rest: js,
      lens: G.bones.map((b) => sc(Math.hypot(b[0], b[1]))),
      a3: Math.atan2(G.bones[2][0], G.bones[2][1]),
      up: Math.atan2(G.bones[0][1], G.bones[0][0]),
      reach: sc(Math.hypot(js[3][0] - top[0], js[3][1] - top[1])),
      w: G.w.map(sc),
    };
  }
  const LF = LEGS.foreN.lens.reduce((a, b) => a + b, 0) + hup;
  const LH = LEGS.hindN.lens.reduce((a, b) => a + b, 0) + hup;
  const hb = sc((LEGS.foreN.rest[3][1] + LEGS.hindN.rest[3][1]) / 2 + HF.up);
  const xs = P.body.map((p) => p[0]);
  const bodyLen = sc(Math.max(...xs) - Math.min(...xs));
  const topY = -Math.min(...P.body.map((p) => p[1]));
  const H = hb + sc(topY + P.neck.len * 0.7 + P.head.skull[3] * 1.5);
  // The stride: short quick steps for short legs; a trot and a canter cover more ground a step.
  const stride = LF * 1.15;
  // (a newborn's slow careful steps: half the base's pace)
  const walkSpeed = stride * 0.7;
  const cycleOf = (trot, run) => stride * (1 + 0.3 * trot + 0.5 * run);
  // (the spine: points behind the waist turn with the loin, ahead of it with the withers)
  const waist = (x) => ease((x + 4) / 8);
  const spine = (p, aL, aT) => {
    const k = waist(p[0]);
    const q = [sc(p[0]), sc(p[1])];
    const a = turn(q, aL);
    const b = turn(q, aT);
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  };
  const bellyY = Math.max(...P.body.map((p) => p[1]));
  const LIE_H = sc(bellyY) * 0.96;
  const REAR = 40;
  const BUCK = 24;

  // A hoof planted at `xc` (its sole's middle) on the line y = -lift, tipped by `fr` (+: the heel up,
  // peeling over the toe; -: the toe up, on its heel): where its fetlock is.
  const fetlockOf = (xc, lift, fr) => {
    const corner = fr >= 0 ? hw * 0.52 : -hw * 0.46;
    const c = [xc + corner, -lift];
    return plus(c, turn([-(hx + corner), -hup], fr));
  };
  // One hoof through the stride at phase q: planted (s: 0..1) or swinging (v: 0..1); dx along the
  // body, lift, the slant of the cannon (a3) and the hoof's tip (fr).
  function stepOf(L, q, duty, cyc, liftH, fold) {
    const reach = (cyc * duty) / 2;
    const r0 = L.a3;
    if (q < duty) {
      const st = q / duty;
      const a3 = r0 + lerp(0.16, -0.38, st);
      const fr = st < 0.15 ? lerp(-0.14, 0, ease(st / 0.15)) : 0.5 * ease((st - 0.7) / 0.3);
      return { dx: reach * (1 - 2 * st), lift: 0, a3, fr, s: st, v: -1 };
    }
    const v = (q - duty) / (1 - duty);
    // (the swing as a curve whose speed at each end matches the stance, so in the world the hoof
    // eases off the ground and eases down onto it, never jerking)
    const m = (-2 * reach * (1 - duty)) / duty;
    const v2 = v * v;
    const v3 = v2 * v;
    const dx = (2 * v3 - 3 * v2 + 1) * -reach + (v3 - 2 * v2 + v) * m + (-2 * v3 + 3 * v2) * reach + (v3 - v2) * m;
    const lift = liftH * Math.sin(Math.PI * v ** 0.85);
    let a3;
    let fr;
    if (!L.hind) {
      // (a fore: the knee lifts and the cannon folds back under it, the hoof flipped up; then the leg
      // reaches out straight to land heel first)
      a3 = v < 0.45 ? lerp(r0 - 0.38, -fold, ease(v / 0.45)) : lerp(-fold, r0 + 0.16, ease((v - 0.45) / 0.55));
      fr = v < 0.45 ? lerp(0.5, 0.35 + fold * 0.55, ease(v / 0.45)) : lerp(0.35 + fold * 0.55, -0.14, ease((v - 0.45) / 0.55));
    } else {
      // (a hind: the hock flexes, the hoof trailing, then swings through)
      a3 = v < 0.4 ? lerp(r0 - 0.38, -fold * 0.62, ease(v / 0.4)) : lerp(-fold * 0.62, r0 + 0.16, ease((v - 0.4) / 0.6));
      fr = v < 0.4 ? lerp(0.5, 0.3 + fold * 0.35, ease(v / 0.4)) : lerp(0.3 + fold * 0.35, -0.14, ease((v - 0.4) / 0.6));
    }
    return { dx, lift, a3, fr, s: -1, v };
  }
  // The leg's bones reaching a fetlock at `F` from its top joint T, the cannon at slant a3: the knee
  // (the hock) first, then the upper two bones to it, the elbow bending back and the stifle forward.
  function reachTo(L, T, F, a3) {
    const [l1, l2, l3] = L.lens;
    const J2t = [F[0] - Math.sin(a3) * l3, F[1] - Math.cos(a3) * l3];
    const gx = J2t[0] - T[0];
    const gy = J2t[1] - T[1];
    const d0 = Math.hypot(gx, gy) || 1;
    const d = clamp(d0, Math.abs(l1 - l2) + 0.3, l1 + l2 - 0.01);
    const phi = Math.atan2(gy, gx);
    const bend = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const ka = phi + (L.hind ? -bend : bend);
    const J1 = plus(T, [Math.cos(ka) * l1, Math.sin(ka) * l1]);
    const J2 = plus(T, [(gx / d0) * d, (gy / d0) * d]);
    const Pf = [J2[0] + Math.sin(a3) * l3, J2[1] + Math.cos(a3) * l3];
    return { T, J1, J2, P: Pf, up: Math.atan2(J1[1] - T[1], J1[0] - T[0]) };
  }

  // ---------- The skeleton this frame ----------
  function skeleton(S, a) {
    const st = a.mo.rig;
    const t = a.t;
    const w = a.walkW ?? 0;
    const u = st.hfU ?? 0;
    const trot = st.hfTrot ?? 0;
    const run = st.hfRun ?? 0;
    const dt = Math.min(0.05, Math.max(0, a.dt ?? 0));
    const down = clamp(Math.max(S.lie, S.sleep), 0, 1);
    // (lying down front end first, getting up rump first)
    // (bow: down on her knees in front, her rump left up in the air)
    const bow = clamp(S.bow, 0, 1);
    const downF = Math.max(ease(down / 0.7), bow);
    const downH = ease((down - 0.3) / 0.7);
    const cyc = cycleOf(trot, run);
    const duty = lerp(lerp(0.64, 0.5, trot), 0.42, run);
    const liftH = LF * lerp(lerp(0.2, 0.24, trot), 0.26, run);
    const fold = lerp(lerp(1, 1.5, trot), 1.7, run);
    // The step: each hoof's place; how low each end of the body rides over its planted legs.
    const steps = {};
    let fN = 0;
    let fD = 0;
    let hN = 0;
    let hD = 0;
    let withers = 0;
    for (const [k, L] of Object.entries(LEGS)) {
      const q = frac(u + gaitPhase(k, trot, run));
      const g = stepOf(L, q, duty, cyc, liftH, fold);
      steps[k] = g;
      if (g.v >= 0) continue;
      const wt = ease(g.s / 0.12) * ease((1 - g.s) / 0.12) + 1e-3;
      const sink = L.reach - Math.sqrt(Math.max(0, L.reach * L.reach - g.dx * g.dx));
      if (L.hind) {
        hN += sink * wt;
        hD += wt;
      } else {
        fN += sink * wt;
        fD += wt;
        withers = Math.max(withers, Math.sin(Math.PI * g.s) * wt);
      }
    }
    const sm = (st.hfSink ??= { f: 0, h: 0 });
    const kf = dt > 0 ? Math.min(1, dt * 18) : 1;
    if (fD > 0) sm.f = lerp(sm.f, fN / fD, kf);
    if (hD > 0) sm.h = lerp(sm.h, hN / hD, kf);
    const rock = Math.atan2((sm.f - sm.h) * w, bodyLen * 1.4);
    // (a canter rocks the body like a rocking horse, fore end up as the hinds take it)
    const lope = Math.sin(TAU * u + 0.9) * 5 * run * w;
    // The spine's two bones; the lying body levels out, its front end down first.
    let aL = (S.pitch - S.arch / 2 + S.hipLift + lope) * D2R + rock;
    let aT = (S.pitch + S.arch / 2 + lope) * D2R + rock;
    aL = lerp(aL, 0, down);
    aT = lerp(aT, 0, down);
    const kneel = ((ease(down / 0.7) - downH) * 12 + bow * 30) * D2R;
    aL += kneel;
    aT += kneel;
    let pH = hb + S.lift - clamp(S.crouch, 0, 1.2) * hb * 0.26;
    pH = lerp(pH, LIE_H, Math.max(lerp(ease(down / 0.7), downH, 0.5), bow * 0.6));
    // (trembling: the body shivers over hooves that stay put)
    let pivot = [S.x + Math.sin(t * 34) * sc(0.55) * clamp(S.shake, 0, 1), -pH - S.hop + (sm.f + sm.h) * 0.4 * w];
    // The whole body turned about one point: the hind hips as it rears and grazes, the shoulders as
    // it bucks (that point stays put, the rest swings round it).
    const turnAbout = (pt, d) => {
      if (!d) return;
      const A = spine(pt, aL, aT);
      pivot = plus(pivot, minus(A, turn(A, d)));
      aL += d;
      aT += d;
    };
    turnAbout(P.hind.top, -REAR * clamp(S.rear, 0, 1.2) * D2R);
    turnAbout(P.fore.top, BUCK * clamp(S.kick, 0, 1.2) * D2R);
    turnAbout(P.hind.top, (GRAZE.pitch ?? 0) * clamp(S.graze, 0, 1) * D2R);
    const at = (p) => plus(pivot, spine(p, aL, aT));
    // The neck and the head: the head nodding with the walk, held up against the body's tipping.
    const nod = Math.sin(TAU * 2 * u + 0.7) * lerp(2.4, 1.2, run) * w * (1 - down);
    const nb = at(P.neck.base);
    const NL = sc(P.neck.len);
    let na = aT * 0.55 + (P.neck.ang + S.neck + nod * 0.4) * D2R;
    let ha = aT * 0.3 + (S.head + S.neck * 0.3 + nod) * D2R;
    // (grazing: the neck lowered just far enough that the nose touches the ground, whatever the body
    // does; nibbling)
    const gz = clamp(S.graze, 0, 1);
    if (gz > 0 && GRAZE.head != null) {
      const gha = aT * 0.3 + (GRAZE.head + Math.sin(t * 7.5) * 3 * hold(frac(t / 4.2), 0, 0.1, 0.55, 0.7)) * D2R;
      const tip = turn(P.head.tip.map(sc), gha);
      const want = (-0.3 - tip[1] - nb[1]) / NL;
      const gna = Math.asin(clamp(want, -1, 1));
      na = lerp(na, gna, gz);
      ha = lerp(ha, gha, gz);
    }
    const hp = plus(nb, [Math.cos(na) * NL, Math.sin(na) * NL]);
    const brow = plus(hp, turn(P.head.brow.map(sc), ha));
    // Each leg: its hoof's place (the step, or a pose), then its bones.
    const tuck = clamp(Math.max(S.tuck, S.hop / (hb * 0.45)), 0, 1) * (1 - clamp(S.fly, 0, 1)) * (1 - clamp(S.stiff, 0, 1));
    const legs = {};
    for (const [k, L] of Object.entries(LEGS)) {
      const g = steps[k];
      const T = at(L.hind ? L.top : [L.top[0] + (g.dx / s) * 0.05 * w, L.top[1]]);
      const xr = sc(L.rest[3][0]) + S.x * 0.35 * (1 - w);
      let F = fetlockOf(xr + hx + g.dx * w, g.lift * w + S.hop, g.fr * w);
      let a3 = lerp(L.a3, g.a3, w);
      let fr = g.fr * w;
      const to = (f, ang, tip, k2) => {
        if (!(k2 > 0)) return;
        F = mid(F, f, k2);
        a3 = lerp(a3, ang, k2);
        fr = lerp(fr, tip, k2);
      };
      const near = !L.far;
      // her legs slid apart, fores forward and hinds back, the near pair further (the hooves flat on the ground)
      F = plus(F, [sc(3.1) * S.splay * (L.hind ? -1 : 1) * (near ? 1 : 0.35), 0]);
      // galloping on the spot: each hoof round its own loop, the fores and the hinds a half turn apart
      if (S.gallop > 0.01) {
        const th = TAU * (t * 3.4 + (L.hind ? 0.5 : 0) + (near ? 0 : 0.14));
        const up = Math.max(0, Math.sin(th));
        to([xr + LF * 0.5 * Math.cos(th), -hup - LF * 0.34 * up], lerp(L.a3, -1.1, up), lerp(0, 1, up), clamp(S.gallop, 0, 1));
      }
      // holding up her sore knee
      if (k === 'foreN') to(plus(T, [LF * 0.3, LF * 0.56]), -0.75, 0.8, clamp(S.offer, 0, 1));
      // pawing the ground: the near forehoof lifted, struck forward, dragged back
      if (k === 'foreN' && S.paw > 0.01) {
        const th = TAU * frac(t * 1.7);
        const up = Math.max(0, -Math.sin(th));
        const f = [xr + LF * 0.2 * Math.cos(th), -hup - LF * 0.2 * up];
        to(f, lerp(L.a3, -0.9, up), lerp(0, 0.9, up), clamp(S.paw, 0, 1));
      }
      // stiff (the pronk): every leg locked straight down under its joint
      to(plus(T, [sc(L.rest[3][0] - L.top[0]) * 0.6, L.reach * 0.97]), L.a3, 0.45, clamp(S.stiff, 0, 1));
      // stretched out in a leap
      to(plus(T, L.hind ? [-LH * 0.72, LH * 0.42] : [LF * 0.72, LF * 0.48]), L.hind ? -1.25 : 0.95, L.hind ? 1.2 : -0.5, clamp(S.fly, 0, 1));
      // folded up in a jump
      to(plus(T, L.hind ? [-LH * 0.05, LH * 0.42] : [LF * 0.24, LF * 0.38]), L.hind ? -1.3 : -1.95, L.hind ? 1.3 : 1.9, tuck);
      // a buck: both hinds kicked out behind, the soles to the foe
      if (L.hind) to(plus(T, [-LH * 0.9, LH * 0.12]), -1.55, 1.5, clamp(S.kick, 0, 1));
      // reared up: the forelegs folded at the knee, paddling in turn
      if (!L.hind) {
        const pd = 0.5 + 0.5 * Math.sin(t * 9 + (L.far ? Math.PI : 0));
        to(plus(T, [lerp(LF * 0.2, LF * 0.48, pd), lerp(LF * 0.34, LF * 0.5, pd)]), lerp(-2.05, -1.05, pd), lerp(1.9, 1.1, pd), ease(clamp(S.rear, 0, 1)));
      }
      // lying: a fore folded under at the knee (the knee forward, the cannon back under the chest);
      // a hind folded at the hock (the hock behind, the cannon forward under the belly)
      if (L.hind) {
        const J2 = [T[0] - L.lens[1] * 0.2, -L.w[2] * 0.5];
        to([J2[0] + L.lens[2] * 0.98, -L.w[3] * 0.5], 1.42, -0.2, downH);
      } else {
        const J2 = [T[0] + L.lens[1] * 0.62, -L.w[2] * 0.5];
        to([J2[0] - L.lens[2] * 0.98, -L.w[3] * 0.5], -1.45, 1.5, downF);
      }
      const b = reachTo(L, T, F, a3);
      legs[k] = { k, hind: L.hind, far: L.far, near, ...b, fr, w: L.w, g };
    }
    // The outline: each point on the spine; near the near legs following their upper bones; the
    // withers rolling up as a forehoof takes the weight.
    const dF = (legs.foreN.up - (LEGS.foreN.up + aT)) * 0.5;
    const dH = (legs.hindN.up - (LEGS.hindN.up + aL)) * 0.5;
    const about = (q, c, an) => plus(c, turn(minus(q, c), an));
    const lift = withers * sc(0.6) * w * (1 - run);
    const bodyPt = (p) => {
      let q = at(p);
      if (p[2]) q = mid(q, about(q, legs.foreN.T, dF), p[2]);
      if (p[3]) q = mid(q, about(q, legs.hindN.T, dH), p[3]);
      if (p[4]) q = plus(q, turn([0, -lift * p[4]], aT));
      return q;
    };
    // The ears: one spring each, swung by the head turning and the body bobbing, a little apart.
    const ay = (() => {
      const e = (st.hfBob ??= { y: pivot[1], vy: 0 });
      const vy = dt > 0 ? (pivot[1] - e.y) / dt : 0;
      const acc = dt > 0 ? clamp((vy - e.vy) / dt, -900, 900) : 0;
      e.y = pivot[1];
      e.vy = vy;
      return acc;
    })();
    const spin = dt > 0 ? (ha - (st.hfHa ?? ha)) / dt : 0;
    st.hfHa = ha;
    const ears = [];
    for (const [i, kk, cc] of [[0, 190, 15], [1, 150, 13]]) {
      const e = ((st.hfEar ??= [])[i] ??= { x: 0, v: 0 });
      const n = dt > 0 ? Math.ceil(dt / (1 / 240)) : 0;
      for (let j = 0; j < n; j++) {
        e.v += (-e.x * kk - e.v * cc - spin * 2.2 + ay * 0.0016) * (dt / n);
        e.x = clamp(e.x + e.v * (dt / n), -0.4, 0.4);
      }
      ears.push(e.x);
    }
    // The tail: from the rump, a chain of springs, each following the one before, softer to the tip;
    // swishing now and then, held up as it runs or bucks.
    const T0 = P.tail;
    const tail = [bodyPt(T0.root)];
    const chain = (st.hfTail ??= []);
    let prev = 0;
    const up0 = T0.ang < 0;
    for (let i = 1; i <= T0.segs.length; i++) {
      const kf = i / T0.segs.length;
      let goal;
      if (i === 1) {
        const lifted = clamp(-S.tailUp / 70, -0.6, 1);
        const sw = S.swish * Math.sin(t * 11) * 0.35;
        goal = aL + (T0.ang + (up0 ? 1 : -1) * (w * 6 + run * 30) - lifted * (up0 ? 18 : 48)) * D2R + sw;
      } else goal = prev + (T0.curl * D2R) * kf + Math.sin(t * 1.3 - i * 0.7) * 0.03;
      const sp = (chain[i] ??= { x: goal, v: 0 });
      const n = dt > 0 ? Math.ceil(dt / (1 / 240)) : 0;
      for (let j = 0; j < n; j++) {
        sp.v += ((goal - sp.x) * (300 - kf * 130) - sp.v * (22 - kf * 6)) * (dt / n);
        sp.x += sp.v * (dt / n);
      }
      if (!(Math.abs(sp.x - goal) < 1)) sp.x = goal + clamp(sp.x - goal, -1, 1) || goal;
      prev = sp.x;
      tail.push(plus(tail[i - 1], [Math.cos(sp.x) * sc(T0.segs[i - 1]), Math.sin(sp.x) * sc(T0.segs[i - 1])]));
    }
    // The mane ridge (the foal): from the poll down the top of the neck to the withers, its middle
    // lagging the bob a touch on a spring.
    let mane = null;
    if (P.neck.mane) {
      const mm = (st.hfMane ??= { x: 0, v: 0 });
      const n = dt > 0 ? Math.ceil(dt / (1 / 240)) : 0;
      for (let j = 0; j < n; j++) {
        mm.v += (-mm.x * 260 - mm.v * 16 + ay * 0.004) * (dt / n);
        mm.x = clamp(mm.x + mm.v * (dt / n), -1.2, 1.2);
      }
      // (riding the neck's top edge, so it stands up off the neck as a soft ridge)
      const [, , rx, ry] = P.head.skull;
      const poll = plus(hp, turn([sc(-rx * 0.55), sc(-ry * 0.62)], ha));
      const wth = bodyPt([P.body[1][0] + 1.4, P.body[1][1] + 0.6, 0, 0, 1]);
      const back = [Math.cos(na - Math.PI / 2), Math.sin(na - Math.PI / 2)];
      const ridge = (f, k) => {
        const half = sc(lerp(P.neck.w[0], P.neck.w[1], f)) / 2;
        return plus(mid(nb, hp, f), [back[0] * (half + sc(0.4)), back[1] * (half + sc(0.4)) + mm.x * k]);
      };
      mane = [poll, ridge(0.78, 0.4), ridge(0.45, 1), ridge(0.12, 0.6), wth];
    }
    return { pivot, aL, aT, at, bodyPt, legs, nb, hp, na, ha, brow, ears, twitch: a.hfTwitch ?? [0, 0], earsUp: S.ears, tail, mane, down };
  }

  // GRAZE: worked out once: how far the body tips forward about its hips and how the head is held
  // so the nose reaches the ground (the neck's angle then found live each frame).
  const GRAZE = { pitch: 0, head: null, crouch: 0.4 };
  {
    const zero = Object.fromEntries(CH.map((c) => [c, 0]));
    const probe = { t: 0, dt: 0, walkW: 0, mo: { rig: {} } };
    // (the body tipped no more than 18 degrees and crouched a little on all fours, the head turned
    // as low as it goes; a long-legged foal that still can't reach splays down no further: it sniffs)
    let best = null;
    let low = { y: -1e9, pitch: 18, head: 60 };
    for (let pitch = 4; pitch <= 18 && !best; pitch += 2) {
      GRAZE.pitch = pitch;
      for (let head = 40; head <= 95; head += 5) {
        const sk = skeleton({ ...zero, graze: 1, crouch: GRAZE.crouch }, probe);
        const ha = sk.aT * 0.3 + head * D2R;
        const y = sk.nb[1] + sc(P.neck.len) * 0.98 + turn(P.head.tip.map(sc), ha)[1];
        if (y > low.y) low = { y, pitch, head };
        if (y >= -0.3) {
          best = { pitch, head };
          break;
        }
      }
    }
    Object.assign(GRAZE, best ?? low);
  }
  // SLEEP: lying, the neck lowered until the chin rests on the ground.
  const SLEEP = (() => {
    const zero = Object.fromEntries(CH.map((c) => [c, 0]));
    const probe = { t: 0, dt: 0, walkW: 0, mo: { rig: {} } };
    for (let neck = 0; neck <= 110; neck += 2) {
      const sk = skeleton({ ...zero, sleep: 1, neck, head: 26 - neck * 0.3 }, probe);
      const tip = plus(sk.hp, turn(P.head.tip.map(sc), sk.ha));
      if (tip[1] >= -0.4) return { neck, head: 26 - neck * 0.3 };
    }
    return { neck: 110, head: -7 };
  })();

  // ---------- Drawing ----------
  const tone = (a, c) => {
    const k = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
    if (k <= 0) return c;
    const [r, g, b] = toRgb(c);
    return `rgb(${Math.round(r + (255 - r) * k)},${Math.round(g + (255 - g) * k)},${Math.round(b + (255 - b) * k)})`;
  };
  const line = (ctx) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  const glow = (ctx, c, r, k, col) => {
    const [cr, cg, cb] = toRgb(col);
    const gr = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r);
    gr.addColorStop(0, `rgba(${cr},${cg},${cb},${k})`);
    gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = gr;
    ctx.fillRect(c[0] - r, c[1] - r, r * 2, r * 2);
  };
  const outline = loop(P.body, 4);
  const bodyOf = (sk) => (sk.pts ??= outline.map(sk.bodyPt));
  // (clip to everything but the body: a part coming out of it shows only where it is out)
  const clipOffBody = (ctx, sk) => {
    ctx.beginPath();
    ctx.rect(-1e4, -1e4, 2e4, 2e4);
    const pts = bodyOf(sk);
    for (let i = 0; i < pts.length; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.clip('evenodd');
  };
  // (over the body's edge where a part comes out of it, a band of the part's colour, so not even a
  // hairline shows where the two meet)
  const seal = (ctx, a, sk, shape) => {
    ctx.save();
    ctx.beginPath();
    shape(ctx);
    ctx.clip('nonzero');
    trace(ctx, bodyOf(sk));
    ctx.strokeStyle = tone(a, C.base);
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  };

  // The hoof and pastern, in the fetlock's frame (turned by fr): a short pastern down and forward to
  // the coronet, the hoof a soft rounded block, its front sloped, its sole flat; a soft knob at the
  // fetlock.
  const hoofLoop = loop([
    [hx - hw * 0.36, hup - hh], [hx + hw * 0.24, hup - hh], [hx + hw * 0.47, hup - hh * 0.45], [hx + hw * 0.56, hup - hh * 0.06],
    [hx + hw * 0.36, hup], [hx - hw * 0.36, hup], [hx - hw * 0.5, hup - hh * 0.2], [hx - hw * 0.47, hup - hh * 0.62],
  ], 3);
  const footPath = (ctx, Lg, grow = 0) => {
    const at = (p) => plus(Lg.P, turn(p, Lg.fr));
    tube(ctx, [Lg.P, at([hx * 0.75, hup - hh * 0.8])], [Lg.w[3], hw * 0.66], grow);
    const c = [hx, hup - hh / 2];
    const kx = 1 + (2 * grow) / hw;
    const ky = 1 + (2 * grow) / hh;
    const pts = hoofLoop.map(([x, y]) => at([c[0] + (x - c[0]) * kx, c[1] + (y - c[1]) * ky]));
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    const r = Math.max(0.1, Lg.w[3] * 0.62 + grow);
    ctx.moveTo(Lg.P[0] + r, Lg.P[1]);
    ctx.arc(Lg.P[0], Lg.P[1], r, 0, TAU);
  };
  const hoofOnly = (ctx, Lg, grow) => {
    const at = (p) => plus(Lg.P, turn(p, Lg.fr));
    const c = [hx, hup - hh / 2];
    const pts = hoofLoop.map(([x, y]) => at([c[0] + (x - c[0]) * (1 + (2 * grow) / hw), c[1] + (y - c[1]) * (1 + (2 * grow) / hh)]));
    trace(ctx, pts);
  };
  const SLIM = [0, 0.08, 0.24];
  const legShape = (Lg) => bones([Lg.T, Lg.J1, Lg.J2, Lg.P], Lg.w, SLIM);
  const lowerShape = (Lg) => bones([Lg.J1, Lg.J2, Lg.P], Lg.w.slice(1), SLIM.slice(1));
  // (the shade down the back of the forearm / gaskin and the cannon)
  const backShade = (ctx, Lg, col) => {
    ctx.fillStyle = col;
    for (const [p0, p1, w0, w1] of [[Lg.J1, Lg.J2, Lg.w[1], Lg.w[2]], [Lg.J2, Lg.P, Lg.w[2], Lg.w[3]]]) {
      const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
      let nx = (p0[1] - p1[1]) / l;
      let ny = (p1[0] - p0[0]) / l;
      if (nx * -0.8 + ny * 0.6 < 0) {
        nx = -nx;
        ny = -ny;
      }
      ctx.beginPath();
      tube(ctx, [[p0[0] + nx * w0 * 0.3, p0[1] + ny * w0 * 0.3], [p1[0] + nx * w1 * 0.3, p1[1] + ny * w1 * 0.3]], [w0 * 0.36, w1 * 0.36]);
      ctx.fill('nonzero');
    }
  };
  const darkHoof = (ctx, a, Lg) => {
    ctx.beginPath();
    hoofOnly(ctx, Lg, -0.55);
    ctx.fillStyle = tone(a, Lg.far ? HOOF_F : HOOF_N);
    ctx.fill();
    // (a soft sheen down its front; a split hoof's cleft)
    ctx.save();
    ctx.beginPath();
    hoofOnly(ctx, Lg, -0.55);
    ctx.clip();
    const at = (p) => plus(Lg.P, turn(p, Lg.fr));
    glow(ctx, at([hx + hw * 0.12, hup - hh * 0.62]), hw * 0.42, Lg.far ? 0.25 : 0.4, C.lt);
    if (HF.split) {
      ctx.beginPath();
      ctx.moveTo(...at([hx + hw * 0.2, hup - hh * 0.52]));
      ctx.quadraticCurveTo(...at([hx + hw * 0.32, hup - hh * 0.25]), ...at([hx + hw * 0.3, hup + 0.4]));
      ctx.strokeStyle = tone(a, Lg.far ? C.deep : C.sh);
      ctx.lineWidth = Math.max(0.5, hw * 0.09);
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
  };
  function drawLeg(ctx, a, mode, k) {
    const sk = a.hk;
    const Lg = sk.legs[k];
    const [pts, wl] = legShape(Lg);
    const whole = (c2, grow = 0) => {
      tube(c2, pts, wl, grow);
      footPath(c2, Lg, grow);
    };
    if (mode === 'line') {
      ctx.beginPath();
      whole(ctx);
      return line(ctx);
    }
    if (Lg.far) {
      // under the body: a shade darker, a soft line inside its edge, the back of each bone shaded
      ctx.beginPath();
      whole(ctx);
      ctx.fillStyle = tone(a, C.deep);
      ctx.fill('nonzero');
      ctx.beginPath();
      whole(ctx, -0.55);
      ctx.fillStyle = tone(a, C.sh);
      ctx.fill('nonzero');
      ctx.save();
      ctx.beginPath();
      whole(ctx, -0.55);
      ctx.clip('nonzero');
      backShade(ctx, Lg, tone(a, C.deep));
      ctx.restore();
      return darkHoof(ctx, a, Lg);
    }
    // A near leg: only where it comes out of the body (the body itself is its top, so nothing of the
    // leg shows on the body), sealed over the body's edge; a lower leg tucked up in front of the body
    // (a jump, rearing) gets its own edge there.
    const body = bodyOf(sk);
    ctx.save();
    clipOffBody(ctx, sk);
    ctx.beginPath();
    whole(ctx);
    ctx.fillStyle = tone(a, C.base);
    ctx.fill('nonzero');
    ctx.restore();
    seal(ctx, a, sk, (c2) => whole(c2));
    const lower = lowerShape(Lg);
    const lowerPath = (c2, grow = 0) => {
      tube(c2, lower[0], lower[1], grow);
      footPath(c2, Lg, grow);
    };
    // (clear of the upper bone, so nothing round the elbow or the stifle shows on the body)
    const notUpper = () => {
      ctx.beginPath();
      ctx.rect(-1e4, -1e4, 2e4, 2e4);
      tube(ctx, [Lg.T, Lg.J1], [Lg.w[0] + sc(2), Lg.w[1] + sc(1.2)]);
      ctx.clip('evenodd');
    };
    const tucked = inside(body, Lg.P) && sk.down < 0.5;
    if (tucked) {
      ctx.save();
      trace(ctx, body);
      ctx.clip();
      notUpper();
      ctx.beginPath();
      lowerPath(ctx);
      line(ctx);
      ctx.restore();
    }
    // a soft line inside the leg's own outer edge and a shade down the back of its bones: off the
    // body, from the whole leg's outline (so no seam runs round the elbow or the stifle); over the
    // body (tucked), from the lower leg only, clear of the upper bone
    const detail = (path) => {
      ctx.beginPath();
      path(ctx);
      ctx.fillStyle = tone(a, C.sh);
      ctx.fill('nonzero');
      ctx.beginPath();
      path(ctx, -0.55);
      ctx.fillStyle = tone(a, C.base);
      ctx.fill('nonzero');
      ctx.beginPath();
      path(ctx, -0.55);
      ctx.clip('nonzero');
      backShade(ctx, Lg, tone(a, C.sh));
    };
    ctx.save();
    clipOffBody(ctx, sk);
    detail(whole);
    ctx.restore();
    if (tucked) {
      ctx.save();
      trace(ctx, body);
      ctx.clip();
      notUpper();
      detail(lowerPath);
      ctx.restore();
    }
    ctx.save();
    if (!tucked) clipOffBody(ctx, sk);
    darkHoof(ctx, a, Lg);
    if (k === 'foreN') drawPlaster(ctx, a, Lg);
    ctx.restore();
  }
  // The sticking plaster on her knee (she trips a lot): across the joint, turned with the leg, its pad in the middle.
  function drawPlaster(ctx, a, Lg) {
    const an = Math.atan2(Lg.P[1] - Lg.J1[1], Lg.P[0] - Lg.J1[0]) - 0.5;
    ctx.save();
    ctx.beginPath();
    tube(ctx, [Lg.J1, Lg.J2, Lg.P], Lg.w.slice(1), -0.1);
    ctx.clip('nonzero');
    ctx.translate(...Lg.J2);
    ctx.rotate(an + Math.PI / 2);
    const L = sc(5);
    const Wd = sc(2.1);
    ctx.beginPath();
    ctx.roundRect(-L / 2, -Wd / 2, L, Wd, Wd * 0.45);
    ctx.fillStyle = tone(a, PLASTER.base);
    ctx.fill();
    ctx.strokeStyle = tone(a, PLASTER.edge);
    ctx.lineWidth = sc(0.4);
    ctx.stroke();
    ctx.fillStyle = tone(a, PLASTER.pad);
    ctx.fillRect(-sc(0.75), -Wd * 0.3, sc(1.5), Wd * 0.6);
    ctx.restore();
  }
  // A lock of her comet hair: from `root` along angle `an` (radians), drifting as if it weighed nothing, the wave
  // running out along it; added to the path as one pointed shape.
  // (`bend`: how it turns over its length, `curl`: back the other way toward the tip, so it runs in an S)
  const LN = 12;
  function lock(ctx, root, an, L, Wd, t, ph, bend, sway, curl = 0) {
    const up = [];
    const dn = [];
    const core = [];
    let [x, y] = root;
    for (let i = 0; i <= LN; i++) {
      const u = i / LN;
      const q = an + bend * u + curl * u * u + Math.sin(t * 1.7 - u * 3.4 + ph) * 0.22 * u + sway * u;
      const hw2 = (Wd / 2) * (u < 0.35 ? lerp(0.7, 1, ease(u / 0.35)) : 1 - ((u - 0.35) / 0.65) ** 1.5);
      core.push([x - Math.sin(q) * hw2 * 0.25, y + Math.cos(q) * hw2 * 0.25]);
      up.push([x + Math.sin(q) * hw2, y - Math.cos(q) * hw2]);
      dn.push([x - Math.sin(q) * hw2, y + Math.cos(q) * hw2]);
      x += (Math.cos(q) * L) / LN;
      y += (Math.sin(q) * L) / LN;
    }
    const pts = [...up, ...dn.reverse()];
    ctx.moveTo(...mid(pts[pts.length - 1], pts[0], 0.5));
    for (let i = 0; i < pts.length; i++) ctx.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % pts.length], 0.5));
    ctx.closePath();
    return core;
  }
  // (the comet's colours from p out to q: apricot, rose, lilac, ice)
  const cometFill = (ctx, a, p, q) => {
    const g = ctx.createLinearGradient(p[0], p[1], q[0], q[1]);
    COMET.forEach((c, i) => g.addColorStop(i / (COMET.length - 1), tone(a, c)));
    return g;
  };
  // (fine pale strands along the locks' lit edges)
  const strands = (ctx, ups, col, lw) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    for (const up of ups) {
      ctx.beginPath();
      for (let i = 3; i < up.length - 2; i++) (i > 3 ? ctx.lineTo : ctx.moveTo).call(ctx, ...up[i]);
      ctx.stroke();
    }
  };
  // The body: its outline over the spine; the back lit, the belly shaded softly between the legs
  // (fading before them), the rump and the shoulder lit round, moving with the legs under them.
  const topline = P.body.filter((p) => p[1] < -5);
  const hindJ = LEGS.hindN.rest[1][0];
  const foreJ = LEGS.foreN.rest[1][0];
  function drawBody(ctx, a, mode) {
    const sk = a.hk;
    const pts = bodyOf(sk);
    trace(ctx, pts);
    if (mode === 'line') return line(ctx);
    ctx.fillStyle = tone(a, C.base);
    ctx.fill();
    ctx.save();
    trace(ctx, pts);
    ctx.clip();
    for (const p of topline) glow(ctx, sk.bodyPt([p[0], p[1] + 2.6, p[2], p[3], p[4]]), sc(4.6), 0.34, C.lt);
    {
      const c = sk.at([(hindJ + foreJ) / 2, bellyY + 1.6]);
      const rx = sc((foreJ - hindJ) / 2 - 2.2);
      const ry = sc(5.2);
      ctx.save();
      ctx.translate(c[0], c[1]);
      ctx.rotate((sk.aL + sk.aT) / 2);
      ctx.scale(rx / ry, 1);
      const [r, g, b] = toRgb(C.sh);
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
      gr.addColorStop(0, `rgba(${r},${g},${b},0.75)`);
      gr.addColorStop(0.55, `rgba(${r},${g},${b},0.4)`);
      gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = gr;
      ctx.fillRect(-ry, -ry, ry * 2, ry * 2);
      ctx.restore();
    }
    const Lf = sk.legs.foreN;
    const Lh = sk.legs.hindN;
    glow(ctx, plus(mid(Lh.T, Lh.J1, 0.2), [-sc(1.4), -sc(1.2)]), sc(6.4), 0.5, C.lt);
    glow(ctx, plus(mid(Lf.T, Lf.J1, 0.25), [sc(0.4), -sc(0.8)]), sc(4.4), 0.42, C.lt);
    glow(ctx, sk.at([P.body[14][0] - 2.2, P.body[14][1]]), sc(3.6), 0.5, C.lt);
    // (star freckles over her rump, like a fawn's spots)
    for (const [x, y, r] of [[-7.6, -4.4, 1.25], [-4.6, -2.6, 0.85], [-8.6, -1, 0.8], [-3.4, -5.4, 0.7], [-5.8, 0.6, 0.6]]) {
      const c = sk.bodyPt([x, y, 0, x < -7 ? 0.2 : 0, 0]);
      star(ctx, c[0], c[1], sc(r * 1.25), sk.aL, tone(a, '#ffc46e'));
      ctx.beginPath();
      ctx.arc(c[0], c[1], sc(r * 0.62), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  // The neck: from inside the chest up into the head; shown only where it comes out of the body.
  const neckPts = (sk) => [sk.nb, mid(sk.nb, sk.hp, 0.5), sk.hp];
  const neckW = [sc(P.neck.w[0]), sc((P.neck.w[0] + P.neck.w[1]) / 2), sc(P.neck.w[1])];
  function drawNeck(ctx, a, mode) {
    const sk = a.hk;
    const pts = neckPts(sk);
    if (mode === 'line') {
      ctx.beginPath();
      tube(ctx, pts, neckW);
      return line(ctx);
    }
    ctx.save();
    clipOffBody(ctx, sk);
    ctx.beginPath();
    tube(ctx, pts, neckW);
    ctx.fillStyle = tone(a, C.base);
    ctx.fill('nonzero');
    // (a soft shade down the throat)
    ctx.beginPath();
    tube(ctx, pts, neckW);
    ctx.clip('nonzero');
    const n = turn([0, 1], sk.na - Math.PI / 2);
    const off = (i) => plus(pts[i], n.map((v) => -v * neckW[i] * 0.42));
    ctx.beginPath();
    tube(ctx, [off(0), off(1), off(2)], neckW.map((v) => v * 0.4));
    ctx.fillStyle = `rgba(${toRgb(C.sh).join(',')},0.45)`;
    ctx.fill('nonzero');
    ctx.restore();
    seal(ctx, a, sk, (c2) => tube(c2, pts, neckW));
  }
  // Her mane: a comet's tail. Locks off the crest of her neck, all sweeping back together into one long stream that
  // narrows to its end, two loose tips peeling off it; weightless, drifting; it stretches out behind her as she goes.
  // One shape, one sweep of colour from the neck out to the tip.
  // (root along the neck 0 withers .. 1 poll; its tip from the neck's base, base units; width; phase; its arch)
  const MANE = [[0.02, -12, -0.5, 6.5, 0.2, -0.5], [0.3, -20, 0.4, 7.5, 0.5, -0.75], [0.55, -15.5, -8.6, 8, 0.9, -0.6], [0.82, -25, -4.6, 9, 0.7, -1], [1.1, -19.5, -11.4, 7.5, 1.2, -1.15]];
  function maneLocks(ctx, a) {
    const sk = a.hk;
    const wind = a.cfWind ?? 0;
    const back = [Math.cos(sk.na - Math.PI / 2), Math.sin(sk.na - Math.PI / 2)];
    const ups = [];
    for (const [f, tx, ty, Wd, ph, bend] of MANE) {
      const half = sc(lerp(P.neck.w[0], P.neck.w[1], f)) / 2;
      const root = plus([lerp(sk.nb[0], sk.hp[0], f), lerp(sk.nb[1], sk.hp[1], f)], [back[0] * (half - sc(1.6)), back[1] * (half - sc(1.6))]);
      const tip = plus(sk.nb, turn([sc(tx * (1 + wind * 0.16)), sc(ty - wind * 1.5)], sk.aT * 0.5));
      const [dx, dy] = minus(tip, root);
      const b = bend * (1 - wind * 0.35);
      const curl = -b * 0.5;
      ups.push(lock(ctx, root, Math.atan2(dy, dx) - b / 2 - curl / 3, Math.hypot(dx, dy) * 1.06, sc(Wd), a.t, ph, b, -sk.ears[1] * 0.9, curl));
    }
    return ups;
  }
  function drawMane(ctx, a, mode) {
    const sk = a.hk;
    ctx.beginPath();
    if (mode === 'line') {
      maneLocks(ctx, a);
      return line(ctx);
    }
    const ups = maneLocks(ctx, a);
    const p = mid(sk.nb, sk.hp, 0.6);
    ctx.fillStyle = cometFill(ctx, a, plus(p, [-sc(1.5), 0]), plus(p, [-sc(23), -sc(1)]));
    ctx.fill('nonzero');
    strands(ctx, ups.filter((_, i) => i !== 2), 'rgba(255,255,255,0.42)', sc(0.5));
  }
  // Her forelock: two short locks between the ears, lifting forward over her brow.
  function drawForelock(ctx, a, mode) {
    const sk = a.hk;
    const at = (x, y) => plus(sk.hp, turn([sc(x), sc(y)], sk.ha));
    const draw = () => [
      lock(ctx, at(-3.4, -6), sk.ha - 0.95, sc(8.6), sc(4.8), a.t, 1.2, 1.7, -sk.ears[0] * 0.5, -0.9),
      lock(ctx, at(-3.6, -5.8), sk.ha - 1.5, sc(8.5), sc(4.2), a.t, 2.3, 1.5, -sk.ears[0] * 0.6, -0.6),
    ];
    ctx.beginPath();
    if (mode === 'line') {
      draw();
      return line(ctx);
    }
    const ups = draw();
    ctx.fillStyle = cometFill(ctx, a, at(-2.6, -6), at(5.6, -12));
    ctx.fill('nonzero');
    strands(ctx, ups, 'rgba(255,255,255,0.55)', sc(0.5));
  }
  // The head, in its own frame (about the middle of the skull, the face to the right).
  const HD = P.head;
  // (her painted head, head.js, in the head's frame)
  function drawHead(ctx, a, mode) {
    const sk = a.hk;
    ctx.save();
    ctx.translate(sk.hp[0], sk.hp[1]);
    ctx.rotate(sk.ha);
    drawHeadArt(ctx, mode, Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6)), a.cfFace ?? 'calm');
    ctx.restore();
  }
  // The ears, in the head's frame: a leaf rooted at its own base inside the head, a deeper tone
  // inside toward the tip; on its spring, perked up or laid back, each flicking on its own.
  const EA = P.ears;
  const earLoop = (L, W) => loop([[-W * 0.2, 0], [0, -W * 0.42], [L * 0.38, -W * 0.5], [L * 0.78, -W * 0.3], [L, 0], [L * 0.78, W * 0.3], [L * 0.38, W * 0.5], [0, W * 0.42]], 3);
  const earOut = earLoop(sc(EA.len), sc(EA.wid));
  const earIn = earLoop(sc(EA.len) * 0.62, sc(EA.wid) * 0.5).map(([x, y]) => [x + sc(EA.len) * 0.3, y]);
  function drawEar(ctx, a, mode, which) {
    const sk = a.hk;
    const far = which === 'far';
    const tw = sk.twitch[far ? 1 : 0];
    const e = sk.earsUp;
    const flick = EA.kind === 'point' ? -0.5 : 0.35;
    const ang = (EA.ang + (e > 0 ? e * EA.perk : -e * EA.flat) + (far ? (EA.kind === 'point' ? -6 : 10) : 0)) * D2R + sk.ears[far ? 1 : 0] * 0.7 + tw * flick;
    ctx.save();
    ctx.translate(...sk.hp);
    ctx.rotate(sk.ha);
    ctx.translate(...EA[far ? 'far' : 'near'].map(sc));
    ctx.rotate(ang);
    trace(ctx, earOut);
    if (mode === 'line') {
      line(ctx);
      ctx.restore();
      return;
    }
    ctx.fillStyle = tone(a, far ? C.sh : C.base);
    ctx.fill();
    trace(ctx, earIn);
    ctx.fillStyle = tone(a, far ? '#e8a088' : '#ffb9a4');
    ctx.globalAlpha *= 0.85;
    ctx.fill();
    ctx.restore();
  }
  // The kid's horn nubs: small soft cones rooted inside the skull, slanting back.
  const HN = P.horns;
  const hornLoop = HN ? loop([[0, -sc(HN.wid) * 0.5], [sc(HN.len) * 0.6, -sc(HN.wid) * 0.36], [sc(HN.len), -sc(0.3)], [sc(HN.len) * 1.06, sc(0.2)], [sc(HN.len) * 0.6, sc(HN.wid) * 0.36], [0, sc(HN.wid) * 0.5], [-sc(1.2), 0]], 3) : null;
  function drawHorn(ctx, a, mode, which) {
    if (!HN) return;
    const sk = a.hk;
    const far = which === 'far';
    ctx.save();
    ctx.translate(...sk.hp);
    ctx.rotate(sk.ha);
    ctx.translate(...HN[far ? 'far' : 'near'].map(sc));
    ctx.rotate((HN.ang + (far ? -6 : 0)) * D2R);
    trace(ctx, hornLoop);
    if (mode === 'line') {
      line(ctx);
      ctx.restore();
      return;
    }
    ctx.fillStyle = tone(a, far ? C.deep : blendHex(C.sh, C.deep, 0.3));
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(sc(HN.len) * 0.45, -sc(HN.wid) * 0.12, sc(HN.len) * 0.36, sc(HN.wid) * 0.14, 0, 0, TAU);
    ctx.fillStyle = tone(a, far ? C.sh : C.lt);
    ctx.globalAlpha *= 0.55;
    ctx.fill();
    ctx.restore();
  }
  // Her tail, the same comet's light: one long swelling stream along its springs, and a lock either side of it.
  const TW = P.tail.w.map(sc);
  function drawTail(ctx, a, mode) {
    const sk = a.hk;
    const Tl = sk.tail;
    const dir = (i) => Math.atan2(Tl[i + 1][1] - Tl[i][1], Tl[i + 1][0] - Tl[i][0]);
    const locks = () => {
      tube(ctx, Tl.slice(0, 4), TW.slice(0, 4).map((v, i) => v * (i === 3 ? 0.6 : 1)));
      return [lock(ctx, Tl[0], dir(0) + 0.1, sc(21), sc(6.6), a.t, 0.6, -0.25, 0, 0.75), lock(ctx, Tl[0], dir(0) + 0.3, sc(12.5), sc(5), a.t, 1.1, 0.1, 0, 0.5), lock(ctx, Tl[0], dir(0) - 0.16, sc(15), sc(5), a.t, 0.2, -0.45, 0, 0.5)];
    };
    ctx.beginPath();
    if (mode === 'line') {
      locks();
      return line(ctx);
    }
    const ups = locks();
    ctx.fillStyle = cometFill(ctx, a, Tl[0], plus(Tl[0], minus(Tl[Tl.length - 1], Tl[0]).map((v) => v * 1.25)));
    ctx.fill('nonzero');
    strands(ctx, ups, 'rgba(255,255,255,0.42)', sc(0.5));
  }

  // ---------- Effects: sparkles on a hit, dust, a pronk's twinkles, speed lines ----------
  const star = (ctx, x, y, r, an, fill) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rr = i % 2 ? r * 0.3 : r;
      const q = an + (i * Math.PI) / 4;
      ctx.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const puff = (ctx, x, y, r, al) => {
    ctx.globalAlpha = al;
    ctx.fillStyle = '#f3eefa';
    ctx.strokeStyle = '#d6cbe6';
    ctx.lineWidth = Math.max(0.4, r * 0.12);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
  };
  const where = (sk, w) => {
    const L = sk.legs;
    if (w === 'brow') return sk.brow;
    if (w === 'hinds') return mid(L.hindN.P, L.hindF.P, 0.5);
    if (w === 'fores') return mid(L.foreN.P, L.foreF.P, 0.5);
    if (w === 'all') return mid(L.hindN.P, L.foreN.P, 0.5);
    return plus(sk.pivot, [0, sc(6)]);
  };
  // ---------- Her own effects: soft round-cornered stars in the comet's colours ----------
  const STARS = ['#ffd27a', '#ffa9b8', '#cfa8f0', '#a8d0ff'];
  // (a star with rounded points, a paler heart, and its own soft edge)
  const cute = (ctx, x, y, r, an, col, al = 1) => {
    if (r < 0.15 || al <= 0) return;
    const shape = (R) => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const q = an - Math.PI / 2 + (i * Math.PI) / 5;
        const k = i % 2 ? 0.56 : 1;
        pts.push([x + Math.cos(q) * R * k, y + Math.sin(q) * R * k]);
      }
      ctx.beginPath();
      ctx.moveTo(...mid(pts[9], pts[0], 0.5));
      for (let i = 0; i < 10; i++) ctx.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % 10], 0.5));
      ctx.closePath();
    };
    ctx.globalAlpha = al;
    shape(r * 1.2);
    ctx.fillStyle = blendHex(col, '#8a6272', 0.45);
    ctx.fill();
    shape(r * 0.98);
    ctx.fillStyle = col;
    ctx.fill();
    shape(r * 0.5);
    ctx.fillStyle = '#fffbe8';
    ctx.fill();
    ctx.globalAlpha = 1;
  };
  const noseOf = (sk, dx = 1.4, dy = 0) => plus(sk.hp, turn([sc(P.head.nose[0] + dx), sc(P.head.nose[1] + dy)], sk.ha));
  // (a flat ring lying on the floor, opening)
  const floorRing = (ctx, x, k, r, col) => {
    ctx.globalAlpha = 1 - k;
    ctx.beginPath();
    ctx.ellipse(x, -0.8, r * easeOut(k), r * 0.24 * easeOut(k), 0, 0, TAU);
    ctx.strokeStyle = col;
    ctx.lineWidth = sc(1.6) * (1 - k) + 0.3;
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  function ownFx(ctx, a, mv, t) {
    const sk = a.hk;
    ctx.save();
    if (mv.trail) {
      // stardust pouring off her as she goes, hanging in the air where she passed, sinking
      for (let i = 0; i < 12; i++) {
        const t0 = mv.trail[0] + (i / 12) * (mv.trail[1] - mv.trail[0]);
        const k = (t - t0) / (0.6 + (i % 3) * 0.14);
        if (k <= 0 || k >= 1) continue;
        const x = sc(-21 + i * 2.1 + Math.sin(i * 5.1) * 2.4) - sc(5) * easeOut(k);
        const y = -hb * (0.35 + ((i * 7) % 10) / 9) + sc(5.5) * k * k;
        cute(ctx, x, y, sc(1.3 + ((i * 3) % 4) * 0.5) * Math.sin(Math.PI * Math.min(1, 0.22 + k * 0.78)), i + k * 3, STARS[i % 4]);
      }
    }
    if (mv.dizzy && t > mv.dizzy[0] && t < mv.dizzy[1]) {
      // three stars round her head
      const al = Math.min(1, (t - mv.dizzy[0]) / 0.12, (mv.dizzy[1] - t) / 0.16);
      for (let i = 0; i < 3; i++) {
        const q = t * 6.5 + (i * TAU) / 3;
        cute(ctx, sk.hp[0] + Math.cos(q) * sc(9.5), sk.hp[1] - sc(10.5) + Math.sin(q) * sc(2.6), sc(1.7 + Math.sin(q) * 0.35) * al, q * 0.4, STARS[i]);
      }
    }
    if (mv.choo != null && t >= mv.choo) {
      const nz = noseOf(sk);
      // the puff of it: three soft bands of warm air fanning out, then the sparks
      const kp = (t - mv.choo) / 0.34;
      if (kp < 1) {
        const R = sc(26) * easeOut(kp);
        for (const [f, col] of [[1, '#ffd9c8'], [0.78, '#ffe9b8'], [0.5, '#fffbe8']]) {
          ctx.globalAlpha = (1 - kp) * 0.85;
          ctx.beginPath();
          ctx.moveTo(nz[0] - sc(1), nz[1]);
          ctx.quadraticCurveTo(nz[0] + R * f * 0.5, nz[1] - R * f * 0.42, nz[0] + R * f, nz[1] - R * f * 0.26);
          ctx.bezierCurveTo(nz[0] + R * f * 1.18, nz[1] - R * f * 0.1, nz[0] + R * f * 1.18, nz[1] + R * f * 0.26, nz[0] + R * f, nz[1] + R * f * 0.36);
          ctx.quadraticCurveTo(nz[0] + R * f * 0.5, nz[1] + R * f * 0.34, nz[0] - sc(1), nz[1]);
          ctx.fillStyle = col;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      st0(a).nose ??= nz;
      const o = st0(a).nose;
      for (let i = 0; i < 12; i++) {
        const k = (t - mv.choo) / (0.5 + (i % 4) * 0.1);
        if (k >= 1) continue;
        const q = -0.42 + (i / 11) * 0.95;
        const d = sc(16 + ((i * 5) % 7) * 3.2) * easeOut(k);
        const y = Math.min(-sc(1.2), o[1] + Math.sin(q) * d + sc(9) * k * k);
        cute(ctx, o[0] + Math.cos(q) * d, y, sc(1.2 + (i % 3) * 0.6) * (1 - k * k), i + k * 4, STARS[i % 4]);
      }
    } else st0(a).nose = null;
    if (mv.drip && t > mv.drip[0] && t < mv.drip[1] + 0.22) {
      // the last star left on her nose, swelling... pop
      const nz = noseOf(sk, 1.2, 1);
      const k = (t - mv.drip[0]) / (mv.drip[1] - mv.drip[0]);
      if (k < 1) cute(ctx, nz[0], nz[1], sc(1 + 2.4 * ease(k)) * (1 + Math.sin(t * 30) * 0.05 * k), Math.sin(t * 5) * 0.25, STARS[0]);
      else {
        const p = (t - mv.drip[1]) / 0.22;
        for (let i = 0; i < 5; i++) cute(ctx, nz[0] + Math.cos(i * 1.26) * sc(6) * easeOut(p), nz[1] + Math.sin(i * 1.26) * sc(6) * easeOut(p), sc(0.9) * (1 - p), i, STARS[i % 4]);
      }
    }
    if (mv.comet) {
      // the little star kicked up from behind, over her head and down on you, its own comet's tail after it
      const [t0, t1] = mv.comet;
      const A = [-LH * 1.5, -hb * 0.8];
      const Z = [sc(33), -sc(2)];
      // (a high arch, well over her ears and down ahead of her nose, never across her face)
      const B1 = [-sc(20), -H * 2.25];
      const B2 = [sc(44), -H * 2.15];
      const at = (k) => {
        const v = 1 - k;
        return [0, 1].map((d) => v * v * v * A[d] + 3 * v * v * k * B1[d] + 3 * v * k * k * B2[d] + k * k * k * Z[d]);
      };
      const k = (t - t0) / (t1 - t0);
      if (k > 0 && k < 1.3) {
        const head = Math.min(1, k);
        const tailAt = Math.max(0, k - 0.34);
        if (tailAt < head) {
          for (const [wd, cols] of [[sc(5.4), ['#9cc6ff', '#c79be8', '#ffb27c']], [sc(2.4), ['#dff4ff', '#ffe3ea', '#fff3c4']]]) {
            for (let i = 0; i < 14; i++) {
              const u0 = i / 14;
              const u1 = (i + 1.3) / 14;
              ctx.beginPath();
              ctx.moveTo(...at(lerp(tailAt, head, u0)));
              ctx.lineTo(...at(lerp(tailAt, head, Math.min(1, u1))));
              ctx.strokeStyle = u0 < 0.5 ? blendHex(cols[0], cols[1], u0 * 2) : blendHex(cols[1], cols[2], u0 * 2 - 1);
              ctx.lineWidth = wd * (0.1 + 0.9 * u0);
              ctx.lineCap = 'round';
              ctx.stroke();
            }
          }
        }
        if (k < 1) cute(ctx, ...at(head), sc(4.2), t * 9, STARS[0]);
      }
      const b = (t - t1) / 0.42;
      if (b > 0 && b < 1) {
        floorRing(ctx, Z[0], b, sc(17), '#ffc46e');
        if (b > 0.18) floorRing(ctx, Z[0], (b - 0.18) / 0.82, sc(11), '#ffb0c0');
        for (let i = 0; i < 7; i++) {
          const q = -Math.PI * (0.1 + (i / 6) * 0.8);
          const d = sc(9 + (i % 3) * 5) * easeOut(b);
          cute(ctx, Z[0] + Math.cos(q) * d, Math.min(-sc(1), Z[1] + Math.sin(q) * d * 1.1 + sc(8) * b * b), sc(1.9 - (i % 2) * 0.6) * (1 - b * b), i + b * 4, STARS[i % 4]);
        }
      }
    }
    ctx.restore();
  }
  const st0 = (a) => a.mo.rig;
  function idleFx(ctx, a) {
    const sk = a.hk;
    const { name, u, k: al } = a.cfIdle;
    ctx.save();
    if (name === 'noseStar') {
      const nz = noseOf(sk, 1.6, -1.6);
      const pulse = 1 + Math.sin(u * 5) * 0.08;
      if (u < 1.8) {
        // swinging down like a feather
        const k = u / 1.8;
        const from = [nz[0] + sc(7), -H - sc(26)];
        const p = mid(from, nz, ease(k) * 0.4 + k * 0.6);
        cute(ctx, p[0] + Math.sin(k * 11) * sc(5) * (1 - k), p[1], sc(1.9) * Math.min(1, k * 6) * pulse, Math.sin(k * 11) * 0.5, STARS[0], al);
      } else if (u < 3.22) cute(ctx, ...nz, sc(1.9) * pulse, 0, STARS[0], al);
      else if (u < 4.4) {
        // off home, a little trail after it
        const k = (u - 3.22) / 1.18;
        const go = (q) => [nz[0] + sc(3 + 9 * q), lerp(nz[1], -H - sc(30), easeOut(q))];
        for (let i = 3; i > 0; i--) if (k - i * 0.07 > 0) cute(ctx, ...go(k - i * 0.07), sc(1.1 - i * 0.2) * (1 - k), i, STARS[i], al);
        cute(ctx, ...go(k), sc(1.9) * (1 - k ** 3), u * 5, STARS[0], al);
      }
    } else if (name === 'plaster') {
      // two soft breaths on her knee
      for (const b of [1.25, 1.95]) {
        const k = (u - b) / 0.6;
        if (k <= 0 || k >= 1) continue;
        const from = noseOf(sk, 0.5, 2.6);
        const kn = sk.legs.foreN.J2;
        for (let i = 0; i < 3; i++) {
          const p = mid(from, kn, clamp(easeOut(k) * (0.7 + i * 0.2), 0, 1));
          puff(ctx, p[0] + sc((i - 1) * 1.8), p[1], sc(0.8 + i * 0.35) * (0.5 + k * 0.7), (1 - k) * 0.8 * al);
        }
      }
      const g = (u - 2.35) / 0.8;
      if (g > 0 && g < 1) for (let i = 0; i < 3; i++) cute(ctx, sk.legs.foreN.J2[0] + sc(Math.cos(i * 2.1) * 5.5), sk.legs.foreN.J2[1] - sc(2 + i * 1.5) - sc(4) * g, sc(1.2) * Math.sin(Math.PI * g), i, STARS[i], al);
    } else if (name === 'skyTry') {
      // a little stardust as she springs, dust as she lands
      for (let i = 0; i < 6; i++) {
        const k = (u - 1.6 - i * 0.05) / 0.7;
        if (k > 0 && k < 1) cute(ctx, sc(-8 + i * 3.2), -sc(6) + sc(5) * k * k - sc((i % 3) * 3), sc(1.4) * (1 - k * k), i + k * 2, STARS[i % 4], al);
      }
      const k = (u - 2.08) / 0.4;
      if (k > 0 && k < 1) for (const d of [-1, 1]) puff(ctx, d * sc(13 + 5 * k), -sc(1.4) - sc(1.6) * k, sc(1.8) * (0.6 + 0.6 * k), (1 - k) * 0.85 * al);
    }
    ctx.restore();
  }
  function drawFx(ctx, m, a) {
    const sk = a.hk;
    const mv = a.hfMove?.mv;
    const t = a.hfMove?.t ?? 0;
    if (a.cfIdle && !mv) idleFx(ctx, a);
    if (!mv) return;
    ownFx(ctx, a, mv, t);
    ctx.save();
    for (const s0 of mv.spark ?? []) {
      const k = after([s0], t, 0.24);
      if (k < 0) continue;
      let [x, y] = where(sk, mv.sparkAt);
      if (mv.sparkAt === 'hinds') x -= sc(2.5);
      const e = easeOut(k);
      ctx.globalAlpha = 1 - k;
      star(ctx, x, y, H * 0.11 * (0.5 + 0.7 * e), k * 0.8, '#ffffff');
      star(ctx, x, y, H * 0.055 * (0.5 + 0.7 * e), k * 0.8 + 0.4, '#fff2a8');
      for (let i = 0; i < 4; i++) {
        const q = (i * TAU) / 4 + 0.6;
        star(ctx, x + Math.cos(q) * H * 0.15 * e, y + Math.sin(q) * H * 0.15 * e, H * 0.028, q, i % 2 ? '#ffc8de' : '#fff6c8');
      }
    }
    for (const s0 of mv.twinkle ?? []) {
      const k = after([s0], t, 0.4);
      if (k < 0) continue;
      const c = plus(sk.pivot, [0, -sc(4)]);
      ctx.globalAlpha = Math.sin(Math.PI * k) * 0.9;
      for (let i = 0; i < 3; i++) {
        const q = -2.4 + i * 0.75;
        const r = sc(12) + k * sc(5);
        star(ctx, c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r, H * 0.04 * (1 - k * 0.4), k * 2 + i, i % 2 ? '#fff2a8' : '#ffffff');
      }
    }
    for (const [d0, w] of mv.dust ?? []) {
      const k = after([d0], t, 0.4);
      if (k < 0) continue;
      const [gx] = where(sk, w);
      const e = 1 - (1 - k) ** 2;
      for (let i = 0; i < 4; i++) {
        const dir = i < 2 ? -1 : 1;
        puff(ctx, gx + dir * sc(2 + (i % 2) * 3) * (0.4 + e), -sc(1 + (i % 2)) - e * sc(2.4), sc(1.4 + (i % 2) * 0.6) * (0.6 + 0.6 * e), (1 - k) * 0.85);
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
        ctx.moveTo(sk.pivot[0] - sc(14) - sc(6) * k, y);
        ctx.lineTo(sk.pivot[0] - sc(24) - sc(10) * k, y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---------- The rig ----------
  function moveNow(m, a, st, t) {
    if (m.act && HOOF_MOVES[m.act.name]) {
      const mv = HOOF_MOVES[m.act.name];
      const T = a.now - m.act.at;
      if (T >= 0 && T < mv.anticT + lastKey(mv)) {
        const tt = T - mv.anticT;
        return [mv, tt, tt < 0 ? (mv.anticT > 0 ? Math.min(1, T / mv.anticT) : 1) : 1];
      }
    }
    if (a.ph.antic > 0 || a.ph.since >= 0) {
      if (!st.hfAtk) {
        const pool = m.def.moves ?? ATTACKS;
        st.hfN = (st.hfN ?? m.uid ?? 0) + 1;
        st.hfPick = m.move ?? pool[st.hfN % pool.length];
      }
      st.hfAtk = true;
      const mv = HOOF_MOVES[st.hfPick];
      if (mv) return a.ph.since >= 0 ? [mv, a.ph.since, 1] : [mv, -(1 - a.ph.antic) * mv.anticT, a.ph.antic];
    } else st.hfAtk = false;
    if (m.hp > 0 && (a.hurtAgo ?? 9) < lastKey(HOOF_MOVES.hurt)) return [HOOF_MOVES.hurt, a.hurtAgo, 1];
    const gl = a.now - (m.gloatAt ?? -9);
    if (m.hp > 0 && gl >= 0 && gl < HOOF_MOVES.pronk.anticT + lastKey(HOOF_MOVES.pronk)) {
      const tt = gl - HOOF_MOVES.pronk.anticT;
      return [HOOF_MOVES.pronk, tt, tt < 0 ? gl / HOOF_MOVES.pronk.anticT : 1];
    }
    // (glad in a scene: a pronk now and then)
    if (m.hp > 0 && m.cine?.mood === 'happy') {
      const c = (t % 2.6) - 0.6;
      if (c < lastKey(HOOF_MOVES.pronk)) return [HOOF_MOVES.pronk, c, c < 0 ? 1 + c / 0.6 : 1];
    }
    return [null, 0, 0];
  }
  const seq = [
    ['hindF', (ctx, a, mode) => drawLeg(ctx, a, mode, 'hindF')],
    ['foreF', (ctx, a, mode) => drawLeg(ctx, a, mode, 'foreF')],
    ['tail', drawTail],
    ['body', drawBody],
    ['hindN', (ctx, a, mode) => drawLeg(ctx, a, mode, 'hindN')],
    ['foreN', (ctx, a, mode) => drawLeg(ctx, a, mode, 'foreN')],
    ['neck', drawNeck],
    ['mane', drawMane],
    ['earF', (ctx, a, mode) => drawEar(ctx, a, mode, 'far')],
    ['hornF', (ctx, a, mode) => drawHorn(ctx, a, mode, 'far')],
    ['hornN', (ctx, a, mode) => drawHorn(ctx, a, mode, 'near')],
    ['head', drawHead],
    ['earN', (ctx, a, mode) => drawEar(ctx, a, mode, 'near')],
    ['forelock', drawForelock],
  ];
  const parts = ['line', 'fill'].flatMap((mode) => seq.map(([name, draw]) => ({ name: mode === 'line' ? name : `${name}~b`, parent: null, at: () => [0, 0], pivot: [0, 0], s: NOTHING, paint: (ctx, a) => draw(ctx, a, mode) })));
  const rand = (n, uid) => {
    const q = Math.sin(n * 12.9898 + (uid % 97) * 78.233) * 43758.5453;
    return q - Math.floor(q);
  };
  const W = Math.ceil(bodyLen * 2.4 + sc(34));
  const Hh = Math.ceil(H * 1.4);
  const rig = makeRig({
    w: W,
    h: Hh,
    soft: true,
    stride,
    recover: 1.4,
    springs: Object.fromEntries(CH.map((c) => [c, c === 'lie' || c === 'sleep' ? [36, 11] : c === 'graze' ? [40, 12] : c === 'paw' || c === 'swish' ? [60, 14] : c === 'neck' || c === 'head' || c === 'ears' ? [150, 21] : [170, 21]])),
    walkStiff: { x: [400, 36], lift: [900, 60], pitch: [400, 38], neck: [240, 28], head: [240, 28] },
    fast: CH.filter((c) => !['neck', 'head', 'ears', 'tailUp', 'swish', 'paw', 'graze'].includes(c)),
    // (its own moves snap as hard as an attack; beaten, it drops within the half second it stays)
    fastNow: (m, a) => Boolean(a.mo.rig?.hfActive) || m.hp <= 0,
    kick: { pitch: -36, head: -40 },
    turnKick: { pitch: 14 },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const t = a.t + ((m.uid ?? 0) % 7) * 1.3;
      // The gait: its phase from the distance walked (never the clock); trotting, then cantering.
      const dt = Math.max(1e-3, a.dt || 0);
      const odo = m.odo ?? 0;
      let d = Math.abs(odo - (st.hfOdo ?? odo));
      if (d > 40) d = 0;
      st.hfOdo = odo;
      st.hfV = lerp(st.hfV ?? 0, Math.min(500, d / dt), Math.min(1, dt * 4));
      const v = st.hfV;
      const trotGoal = a.moving ? clamp((v - walkSpeed * 1.2) / (walkSpeed * 0.45), 0, 1) : 0;
      const runGoal = a.moving ? clamp((v - walkSpeed * 2) / (walkSpeed * 0.6), 0, 1) : 0;
      st.hfTrot = lerp(st.hfTrot ?? 0, trotGoal, Math.min(1, dt * 4));
      st.hfRun = lerp(st.hfRun ?? 0, runGoal, Math.min(1, dt * 4));
      st.hfU = frac((st.hfU ?? 0) + d / cycleOf(st.hfTrot, st.hfRun));
      // (her gait as the walk check reads it; the wind in her mane, eased, from how fast she goes)
      a.gait = { run: st.hfRun, v, walkSpeed: m.def?.speed ?? walkSpeed, k: 1, cadence: v / cycleOf(st.hfTrot, st.hfRun) };
      st.cfWind = lerp(st.cfWind ?? 0, clamp(v / (walkSpeed * 2.2), 0, 1), Math.min(1, dt * 3));
      a.cfWind = st.cfWind;
      // Standing about: breathing; a slow glance round (held, then turning); the weight shifting
      // from end to end; each ear flicking alone; a tail swish; now and then a toss of the head or a
      // few scrapes of a forehoof.
      const uid = m.uid ?? 0;
      const breath = Math.sin(t * 1.5);
      const gb = Math.floor(t / 4.6);
      const look = lerp(rand(gb - 1, uid), rand(gb, uid), ease(frac(t / 4.6) / 0.22)) * 2 - 1;
      const sb = Math.floor(t / 7.4);
      const shift = lerp(rand(sb + 40, uid), rand(sb + 41, uid), ease(frac(t / 7.4) / 0.3)) * 2 - 1;
      const cy = t % 19;
      const toss = hold(cy, 6.2, 6.42, 6.6, 7.3);
      const paw = hold(cy, 12, 12.3, 14.1, 14.6);
      // (now and then she lifts her head and looks up at the sky she fell from)
      const sky = hold(t % 9.2, 5.2, 5.9, 8.2, 8.9) * (1 - toss) * (1 - paw);
      a.hfTwitch = [hold(t % 5.3, 2, 2.06, 2.14, 2.4), hold(t % 6.7, 3.4, 3.46, 3.54, 3.8)];
      const idle = {
        x: shift * 0.5, lift: breath * 0.14, hop: 0, pitch: shift * 1.2, arch: breath * 0.7, hipLift: 0, crouch: 0, lie: 0, sleep: 0, graze: 0, rear: 0, kick: 0, tuck: 0, stiff: 0, fly: 0,
        neck: look * 5 - toss * 22 - paw * 4 - sky * 9, head: look * 3 - toss * 14 + breath * 0.5 + paw * 10 - sky * 19, ears: 0.15 + sky * 0.5 - toss * 0.4 + paw * 0.2, tailUp: 0, swish: hold(t % 8.3, 3, 3.3, 4.4, 4.9), paw, gallop: 0, splay: 0, shake: 0, offer: 0, bow: 0,
      };
      const r = st.hfRun;
      const walk = { ...idle, x: 0, pitch: 0, arch: 0, neck: -3 - r * 5, head: 3 + r * 4, ears: 0.15 - r * 0.6, tailUp: -r * 30, swish: 0, paw: 0 };
      const [mv, mt, anticW] = moveNow(m, a, st, t);
      const base = {};
      for (const c of CH) base[c] = idle[c] * (1 - a.walkW) + walk[c] * a.walkW;
      // (a move starts from plain standing: no glance, toss or pawing of her rest under it)
      if (mv) Object.assign(base, { paw: 0, neck: 0, head: 0, ears: 0.15, swish: 0 });
      base.x /= H;
      base.hop /= H;
      const out = mv ? keyPose(mv, mt, anticW, base) : { ...base };
      // her idle acts: only when she's calm and resting, only one she has time to finish
      const now = a.now ?? t;
      const calmGoal = !mv && m.hp > 0 && !m.pose && !m.habit && !m.cine && !m.talking && !((m.aggroUntil ?? 0) > now) && (a.hurtAgo ?? 9) > 0.6 && a.walkW < 0.05 ? 1 : 0;
      st.cfCalm = lerp(st.cfCalm ?? 0, calmGoal, Math.min(1, dt * (calmGoal ? 3 : 10)));
      let PC = st.cfPiece ?? null;
      if (PC && st.cfCalm < 0.03 && !calmGoal) PC = null;
      if (PC?.name && now - PC.t0 > IDLE_LEN[PC.name]) PC = { name: null, until: now + 1.1 };
      if (PC && !PC.name && now >= PC.until) {
        const left = typeof m.restUntil === 'number' ? m.restUntil - now : Infinity;
        st.cfOrd ??= uid % IDLE_ORDER.length;
        const nm = IDLE_ORDER[st.cfOrd % IDLE_ORDER.length];
        PC = calmGoal && IDLE_LEN[nm] + 0.3 <= left ? { name: nm, t0: now } : { name: null, until: now + 0.6 };
        if (PC.name) st.cfOrd++;
      }
      if (!PC && calmGoal) PC = { name: null, until: now + 0.9 };
      st.cfPiece = PC;
      a.cfIdle = null;
      let idleFace = null;
      if (PC?.name && st.cfCalm > 0.01) {
        const u = now - PC.t0;
        // (its own rest quiet under it: no glance, toss or paw of its own)
        const was = { ...out };
        Object.assign(out, { x: 0, pitch: 0, neck: 0, head: breath * 0.5, ears: 0.15, paw: 0, swish: out.swish });
        idleFace = idleAct(PC.name, u, out);
        const k = st.cfCalm * ease(u / 0.35) * (1 - ease((u - IDLE_LEN[PC.name] + 0.35) / 0.35));
        for (const c of CH) out[c] = lerp(was[c], out[c], c === 'hop' ? st.cfCalm : k);
        a.cfIdle = { name: PC.name, u, k: st.cfCalm };
      }
      const sleeping = m.pose === 'sleep' || (m.habit?.kind === 'nap' && a.now < (m.habit.until ?? 0));
      if (m.pose === 'graze' && !mv) Object.assign(out, { graze: 1, crouch: GRAZE.crouch, x: 0, pitch: 0, neck: 0, head: 0, ears: 0.1, paw: 0, swish: out.swish });
      else if (m.pose === 'lie' && !mv) Object.assign(out, { lie: 1, neck: -4 + look * 4, head: 6 + look * 2, ears: 0.2, paw: 0, tailUp: 8 });
      else if (sleeping && !mv) Object.assign(out, { sleep: 1, lie: 1, neck: SLEEP.neck, head: SLEEP.head + Math.sin(t * 0.9) * 0.8, ears: -0.7, paw: 0, swish: 0, tailUp: 12, lift: Math.sin(t * 0.9) * 0.25 });
      // (a scene's mood: drooping when sad, pawing with the ears back when cross)
      if (m.hp > 0 && m.cine?.mood === 'sad') Object.assign(out, { neck: out.neck + 18, head: out.head + 10, ears: -0.8, tailUp: 16 });
      if (m.hp > 0 && m.cine?.mood === 'angry' && !mv) Object.assign(out, { paw: 1, neck: 8, head: 14, ears: -0.8 });
      if (m.hp <= 0) Object.assign(out, { x: out.x * 0, hop: 0, lie: 1, sleep: 1, neck: SLEEP.neck + 6, head: SLEEP.head + 8, ears: -1, tailUp: 16, rear: 0, kick: 0, stiff: 0, fly: 0, tuck: 0, paw: 0, swish: 0, graze: 0 });
      st.hfActive = Boolean(mv) || a.cfIdle?.name === 'skyTry';
      a.hfMove = mv ? { mv, t: mt } : null;
      // (her face: blinks; looking up at the sky as she stands; her careful feet as she walks; the move's own)
      const blinkK = hold(t % 4.3, 3.2, 3.26, 3.33, 3.4);
      a.cfFace = m.hp <= 0 || (sleeping && !mv) ? 'blink'
        : (a.hurtAgo ?? 9) < 0.45 ? 'ouch'
          : mv === HOOF_MOVES.pronk ? 'happy'
            : mv ? mv.faces?.(mt) ?? 'brave'
              : idleFace ? (blinkK > 0.5 && idleFace !== 'ah' ? 'blink' : idleFace)
              : blinkK > 0.5 ? 'blink'
                : a.walkW > 0.5 ? (frac(t / 5.2) < 0.4 ? 'wobble' : 'calm')
                  : sky > 0.5 ? 'up' : 'calm';
      const res = {};
      for (const c of CH) res[c] = out[c] ?? 0;
      res.x = out.x * H;
      res.hop = out.hop * H;
      return res;
    },
    under: (ctx, m, a, S) => {
      a.hk = skeleton(S, a);
    },
    parts,
    fx: (ctx, m, a) => drawFx(ctx, m, a),
  });
  // (a still for the Monster Book: the body and the head at rest, plain)
  const still = () => ({ w: W, h: Hh, res: 3, shapes: [E(bodyLen * 1.2, Hh - hb, bodyLen * 0.5, sc(7.5), C.base), E(bodyLen * 1.2 + sc(13), Hh - hb - sc(15), sc(HD.skull[2]), sc(HD.skull[3]), C.base)] });
  return { rig, still, stride, speed: walkSpeed, H, w: Math.round(bodyLen * 1.45), h: Math.round(H * 1.08), moves: P.moves };
}

export const HOOF_ARTS = {};
export const HOOF_DEFS = {};
for (const kind of HOOF_KINDS) {
  const r = hoofRig(kind);
  HOOF_ARTS[`blank_${kind}`] = { pad: 10, walk: 8, idle: 8, attack: 5, stride: r.stride, atkMs: [110, 180, 340, 240], draw: r.still, rig: r.rig };
  HOOF_DEFS[kind] = { id: `blank_${kind}`, name: `Blank ${kind}`, art: `blank_${kind}`, w: r.w, h: r.h, speed: r.speed, hp: 100, fight: { windup: 0.5 }, bodyH: r.H, beast: true, moves: r.moves };
}
