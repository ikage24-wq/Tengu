// Windwatch Meerkat's base: a copy of the mouse base (render/mobs/blankrodent.js), made 2026-12-12 by tools/studio/new-monster.mjs.
// Only this copy is worked on (its colours, face, dress hooks, palette options, moves): the base itself is never
// edited, so the bases stay clean for future monsters (the player's rule). The base's own notes follow.
// The Windwatch Meerkat on it (2026-12-12): its own preset (MEERKAT: a long slim body on short legs, the head held
// high on a longer neck, a thin tail held up, standing right up on its hind feet to keep watch), sand fur, and its
// head and ears painted in ./head.js; the base's mouse, squirrel and hamster are left out of this copy.
// The rodent base (2026-11-23, the player: "nice next base animals"): a blank chibi rodent made for a
// rodent from the start, nothing carried over from another base; only the engine is shared (rig.js's
// springs, and blankquad.js's three-bone leg joints, drawn so a leg never shows on the body it comes
// out of). Drawn live like the other blank bases: one smooth shape over its bones, outlined only on
// its outer edge.
//
// The body, side on, facing right:
//   spine   one bendy arc through the whole body, so it curls (`curl`: + bunched up round, − stretched
//           out long) as a rodent does all the time: bunched as its hind feet land up by its
//           forepaws, stretched out in the air; curled right round into a ball (`ball`) to roll or to
//           sleep; sat up on its haunches (`sit`)
//   body    a soft bean: a small chest, a big round haunch, a pale belly
//   legs    short forelegs with little hands that come up to hold things (`hold`: to the chest, then
//           to the mouth), wash its face (`wash`) and throw (`throwArm`); long-footed hind legs, the
//           foot flat when it stands, rolling up onto its toes to push off
//   gait    a squirrel bounds (the forepaws down, the hind feet landing up by them as the back
//           bunches, a push and a long stretched-out flight); a mouse scurries (quick little trotting
//           steps) and bounds when it runs; a hamster scurries on its tiny legs, its round body bobbing
//   head    a round skull and a muzzle (short and blunt, round and cheeky, or long and pointed),
//           cheeks (a hamster's pouches puff up, `cheeks`), a twitching nose (`nose`), buck teeth, a
//           jaw that chatters (`jaw`), faint whiskers, a soft line where the eyes go
//   ears    small and upright with a soft tuft, small and round, or big round dishes; on springs,
//           perking up or laid flat back (`ears`)
//   tail    a squirrel's great plume in an S over its back, flowing a beat behind every move; a
//           mouse's long thin tail trailing in a lazy curve; a hamster's little nub
// Presets: squirrel, hamster, mouse.
// Moves (RODENT_MOVES, the Windwatch Meerkat's own since 2026-12-12): its alarm bark, a digging flurry, a big huff
// (its own wind at last); a flinch, braced against a string of blows (never launched or knocked down: world/mobs.js
// onlyFlinches), and standing proud when it lands one. Poses (m.pose): sit (up on its haunches, paws at its chest),
// eat (a nut held to its mouth, nibbling), sleep (curled up, its tail round it).

import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { hold } from '../mobs/kidrig.js';
import { E } from '../mobs/kit.js';
import { OUTLINE, sprite } from '../pixel.js';
import { legDefs as legDefsOf, placeLeg, legDrawer } from '../mobs/blankquad.js';
import { drawHeadArt, drawEarArt, T as HT, FK } from './head.js';
import { G as GEAR, drawPinwheel } from './gear.js';
import { shown, noLines } from '../partview.js';

// The rig's turn (render/mobs/rig.js): turnF = ease(min(1, 1.3 sin(pi ease(tu)))) for an even tu running 0..1 over
// its `turn` seconds. Undone here, over its rise (and its fall, the same way back): 0 to 1 at an even pace in time.
const unEase = (y) => 0.5 - Math.sin(Math.asin(Math.max(-1, Math.min(1, 1 - 2 * y))) / 3);
const TU1 = unEase(Math.asin(1 / 1.3) / Math.PI);
function turnPace(tf) {
  if (tf <= 0) return 0;
  if (tf >= 1) return 1;
  const e = Math.asin(Math.min(1, unEase(tf) / 1.3)) / Math.PI;
  return Math.max(0, Math.min(1, unEase(e) / TU1));
}

const D2R = Math.PI / 180;
// (the meerkat's sand fur and its soft ink, from its head's colours)
const C = { lt: HT.F.lt, base: HT.F.base, sh: HT.F.sh1, deep: HT.F.sh2, guide: HT.F.sh1, nose: HT.NOSE.base, inner: HT.CR.base, tooth: '#fffaf2', mouth: HT.MO.inside };
const INK = HT.out;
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
// (the same through an open chain, ends included)
function smoothChain(pts, n) {
  const out = [];
  const N = pts.length;
  for (let i = 0; i < N - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(N - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)));
    }
  }
  out.push(pts[N - 1]);
  return out;
}

// ---------- The rodents (units: game px at scale 1, about the middle of the spine; x forward, y down) ----------
// body: its outline round from the front of the chest, over the back, round the haunch, along the
// belly; seat: the bottom of the haunch it sits on. fore/hind: each leg's top joint, its bones (each
// joint from the last), its widths. neck: its base on the chest, length, width, angle (degrees).
// head: skull [rx, ry]; muzzle [x, y, rx, ry]; nose [x, y, r]; cheek [x, y, rx, ry]; teeth [x, y,
// height]. ears: where each ear sits on the skull, its length, width, angle. tail: its root on the
// rump; a chain's segment length, rest angles (degrees, in the body's frame) and widths at each
// joint. sitAng: how far the body tips back to sit up.
// (the meerkat: a long slim body, a deep chest tapering to a small round haunch; slim legs bent a little at rest, so
// its stride has room; long-clawed forepaws for digging, long hind feet it stands right up on; the head held high on
// a longer neck; small ears low on the head (painted in head.js); a thin tail, thick at the root, held up in a curve;
// standing up it tips all the way upright)
const MEERKAT = {
  name: 'Meerkat',
  scale: 0.95,
  body: [[10.4, -0.6], [9.4, -3.8], [6.4, -5.3], [1.6, -5.7], [-3.6, -5.9], [-8.2, -5.3], [-11.6, -3.5], [-13.2, -0.4], [-12.4, 2.8], [-9.4, 4.4], [-5, 3.5], [-0.6, 3.1], [4.2, 3.7], [8.4, 3.1]],
  seat: [-11.6, 3.6],
  haunch: [-8.6, -0.6, 4.6],
  fore: { top: [6.6, 1.2], bones: [[-1.9, 3.1], [1.8, 3], [1, 0.5]], w: [3.8, 2.5, 2.1, 2.1] },
  hind: { top: [-9.2, 0.8], bones: [[2.4, 3], [-2.3, 3], [3.4, 0.7]], w: [6.2, 3.4, 2.5, 2.1] },
  far: [-1.4, -0.6],
  neck: { base: [7.8, -3.2], len: 7.4, w: 5.8, ang: -77 },
  // (in the base's units: where head.js paints its skull, muzzle, nose and mouth, for the paws and effects)
  head: { skull: [7.8, 7.4], muzzle: [6.6, 3, 3.4, 1.9], nose: [9.4, 2.2, 0.8], cheek: [0.6, 4, 7.2, 4.6], teeth: [9, 3.6, 0.8] },
  ears: { kind: 'round', near: [-3.4, -2.4], far: [-5.2, -2.2], len: 2.6, w: 3, ang: -150 },
  tail: { kind: 'string', root: [-12.8, -1.8], seg: 2.5, ang: [-172, -161, -149, -137, -126, -117, -110, -104], w: [3.6, 3, 2.5, 2.1, 1.75, 1.45, 1.2, 0.95, 0.7] },
  sitAng: -86,
  nut: 'berry',
  moves: ['bark', 'scrabble', 'huff'],
};
export const RODENT_PRESETS = { meerkat: MEERKAT };
export const RODENT_KINDS = ['meerkat'];

// ---------- The rodent moves (units: x, hop in body heights; angles in degrees) ----------
// curl: the spine (+ bunched round, − stretched); sit: up on its haunches; ball: curled into a ball;
// free: the legs off the ground, hanging from the body; flop: lying on its back; reach: the head
// reaching forward (−: pulled in); jaw: open; ears: + perked, − flat back; hold: the forepaws up (0.5
// at the chest, 1 at the mouth); wash: rubbing its face; throwArm: −1 wound back over its head, +1
// thrown forward; tailUp: the tail curled further over; swish: the tail whipped forward over it; tip: its near
// forepaw held up high; dig: its forepaws digging in turn, quick, at what's before it.
// `spin`: whole turns of the body (rolling forward +, flipping back −), [from, to, turns], added up.
// Its own (2026-12-12): `faces` [[from, face]] (head.js EXPR; before the first, as it winds up), and its effects:
// `rings` (its bark), `sand` (each stroke of a dig), `wind` [from, to] (its huff), `pw` [from, to] (its pinwheel spun).
// A touch attack lands as the move starts (world.js), so each winds up in its first beat, quick, then strikes;
// `anticT` is its longer wind-up where the game gives one (m.windup).
export const RODENT_MOVES = {
  // Its alarm bark: a meerkat sentry's "HUP!" at what's coming. A breath in, crouched; up tall on its hind feet, chest
  // out; then barked straight at you, head snapping forward, ears flat, tail up stiff, twice.
  bark: {
    anticT: 0.16,
    keys: [
      [0, { x: -0.02, crouch: 0.3, curl: 0.3, pitch: -2, head: -4, ears: 0.3, tailUp: 4 }],
      [0.07, { x: -0.03, sit: 0.6, lift: 0.25, curl: -0.2, pitch: -6, head: -14, ears: 0.9, tailUp: 14 }, 'out'],
      [0.13, { x: 0.05, sit: 0.55, lift: 0.2, curl: 0.1, pitch: 4, head: 9, reach: 0.6, ears: -0.9, tailUp: 22 }, 'out'],
      [0.2, { x: 0.05, sit: 0.55, lift: 0.18, pitch: 1, head: 2, reach: 0.25, ears: -0.6, tailUp: 20 }, 'io'],
      [0.26, { x: 0.06, sit: 0.55, lift: 0.2, curl: 0.1, pitch: 4, head: 9, reach: 0.6, ears: -0.9, tailUp: 22 }, 'out'],
      [0.36, { x: 0.05, sit: 0.5, lift: 0.15, pitch: 1, head: 3, reach: 0.2, ears: -0.4, tailUp: 16 }, 'io'],
      [0.62, { x: 0.03, sit: 0.2, ears: 0.2, tailUp: 6 }, 'io'],
      [0.9, {}, 'io'],
    ],
    faces: [[-9, 'puff'], [0.11, 'bark'], [0.19, 'grit'], [0.24, 'bark'], [0.34, 'grit'], [0.6, 'calm']],
    rings: [0.13, 0.26],
  },
  // Its digging flurry: low, rump up, a wiggle; then lunged in, both forepaws digging at you in turn as fast as they
  // go, the canyon's sand flying.
  scrabble: {
    anticT: 0.2,
    keys: [
      [0, { x: -0.03, crouch: 0.6, curl: 0.4, pitch: 12, head: 10, ears: -0.6, tailUp: 14 }],
      [0.06, { x: -0.05, crouch: 0.55, curl: 0.3, pitch: 14, head: 12, ears: -0.7, tailUp: 20 }, 'io'],
      [0.12, { x: 0.1, crouch: 0.45, curl: -0.2, pitch: 17, head: 16, reach: 0.6, ears: -0.9, tailUp: 24, dig: 1 }, 'out'],
      [0.52, { x: 0.12, crouch: 0.45, curl: -0.1, pitch: 18, head: 17, reach: 0.5, ears: -0.9, tailUp: 24, dig: 1 }, 'lin'],
      [0.64, { x: 0.11, crouch: 0.2, curl: 0.1, pitch: 5, head: 5, ears: -0.3, tailUp: 10 }, 'io'],
      [1, {}, 'io'],
    ],
    faces: [[-9, 'dig'], [0.6, 'lid'], [0.68, 'calm']],
    sand: [0.15, 0.23, 0.31, 0.39, 0.47],
  },
  // Its big huff: the only wind it ever gets is its own. A huge breath in, swelling up tall, cheeks red; held; then
  // blown out at you in one great gust, rocked back by it, its pinwheel whirling behind it; and a look back at the
  // pinwheel, hopeful, as it runs down.
  huff: {
    anticT: 0.24,
    keys: [
      [0, { x: -0.03, sit: 0.5, lift: 0.2, curl: -0.3, pitch: -5, head: -14, ears: 0.7, tailUp: 8 }],
      [0.1, { x: -0.04, sit: 0.6, lift: 0.35, curl: -0.45, pitch: -7, head: -18, ears: 0.9, tailUp: 12 }, 'out'],
      [0.17, { x: 0.02, sit: 0.5, lift: 0.1, curl: 0.35, pitch: 6, head: 8, reach: 0.7, ears: -1, tailUp: -4, swish: 0.4 }, 'out'],
      [0.45, { x: 0.01, sit: 0.45, lift: 0.08, curl: 0.3, pitch: 5, head: 6, reach: 0.6, ears: -0.9, tailUp: -2, swish: 0.3 }, 'lin'],
      [0.62, { sit: 0.5, lift: 0.12, pitch: -2, head: -8, ears: 0.8, tailUp: 10 }, 'io'],
      [0.95, { sit: 0.4, pitch: -1, head: -6, ears: 0.6, tailUp: 6 }],
      [1.25, {}, 'io'],
    ],
    faces: [[-9, 'puff'], [0.15, 'blow'], [0.52, 'lookB'], [0.62, 'hope'], [1, 'calm']],
    wind: [0.17, 0.5],
    pw: [0.17, 0.55],
  },
  // A blow lands: rocked back a touch, head thrown back, eyes screwed shut, ears flat, tail bristling up. A flinch,
  // never more (monsters only flinch).
  hurt: {
    anticT: 0,
    keys: [[0, {}], [0.05, { x: -0.09, crouch: 0.25, curl: 0.7, pitch: -16, head: -26, ears: -1, tailUp: 26 }, 'out'], [0.2, { x: -0.08, crouch: 0.15, curl: 0.4, pitch: -8, head: -14, ears: -0.8, tailUp: 14 }], [0.55, {}, 'io']],
    faces: [[0, 'ouch'], [0.34, 'calm']],
  },
  // Braced against a string of blows (world/mobs.js BRACE): dug in low, head down, ears back, set and stubborn, the
  // dust kicked up round its feet; blows don't budge it.
  brace: {
    anticT: 0,
    keys: [[0, {}], [0.08, { x: -0.04, crouch: 0.7, curl: 0.45, pitch: 9, head: 16, ears: -1, tailUp: -6 }, 'out'], [1.3, { x: -0.03, crouch: 0.65, curl: 0.4, pitch: 8, head: 15, ears: -0.9, tailUp: -4 }], [1.4, { crouch: 0.45, curl: 0.25, pitch: 5, head: 9, ears: -0.5 }, 'io']],
    faces: [[0, 'grit']],
  },
  // Pleased, having landed one: a pleased look up first, then up tall on watch, chest out, two proud little nods, a
  // smiling squint. (Its start gentle: an attack that comes on top of it never breaks off a big rise.)
  proud: {
    anticT: 0.1,
    keys: [
      [0, {}],
      [0.3, { sit: 0.15, pitch: -2, head: -7, ears: 0.6, tailUp: 4 }, 'io'],
      [0.55, { sit: 1, lift: 0.2, curl: -0.3, pitch: -4, head: -10, ears: 0.8, tailUp: 10 }, 'io'],
      [0.8, { sit: 1, lift: 0.2, curl: -0.3, pitch: -3, head: 4, ears: 0.6, tailUp: 10 }, 'io'],
      [1, { sit: 1, lift: 0.2, curl: -0.3, pitch: -4, head: -8, ears: 0.8, tailUp: 10 }, 'io'],
      [1.2, { sit: 1, lift: 0.2, curl: -0.3, pitch: -3, head: 3, ears: 0.6, tailUp: 10 }, 'io'],
      [1.4, { sit: 1, lift: 0.15, pitch: -3, head: -6, ears: 0.7, tailUp: 8 }, 'io'],
      [1.85, {}, 'io'],
    ],
    faces: [[-9, 'calm'], [0.2, 'chuffed'], [1.55, 'calm']],
  },
};
export const RODENT_SHOW = ['bark', 'scrabble', 'huff', 'hurt', 'brace', 'proud'];
const POOL = ['bark', 'scrabble', 'huff'];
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
const since = (moments, t, len) => {
  let best = -1;
  for (const m of moments ?? []) if (t >= m && t <= m + len) best = (t - m) / len;
  return best;
};

const CH = ['x', 'lift', 'hop', 'pitch', 'crouch', 'curl', 'sit', 'ball', 'free', 'flop', 'head', 'reach', 'jaw', 'nose', 'cheeks', 'ears', 'hold', 'wash', 'throwArm', 'tailUp', 'swish', 'tip', 'dig'];
// The lookout's own acts, standing about (2026-12-12, the player: "make the monsters have more life they feel lifeless
// now"), in turn with quiet spells: up on its hind feet to watch the canyon, its eyes going ahead, back over its
// shoulder and ahead again; sniffing the sky, a breath of air turning its pinwheel half round ("was that a
// breeze?"), dying away, and a sigh; up again holding a paw high to feel for any wind, none, and a sigh; a long weary
// yawn. Each act: its keys (seconds in, over its breathing), its faces from a moment on, `gust` when the breath of
// air comes. (head: - up; ears: + perked, - laid back; sit: up on its hind feet; tip: its near forepaw held high)
const ACTS = [
  {
    name: 'watch', len: 5.2,
    keys: [[0, {}], [0.45, { sit: 1, pitch: -3, ears: 0.7, tailUp: 6, head: -5 }, 'out'], [1.3, { sit: 1, pitch: -2, ears: 0.75, tailUp: 5, head: -7 }], [2.4, { sit: 1, pitch: -2, ears: 0.6, tailUp: 5, head: -3 }], [3.5, { sit: 1, pitch: -2, ears: 0.8, tailUp: 6, head: -8 }], [4.5, { sit: 1, pitch: -1, ears: 0.5, tailUp: 4, head: -4 }], [5.2, {}, 'io']],
    faces: [[0, 'calm'], [0.8, 'lookF'], [2.2, 'calm'], [2.45, 'lookB'], [3.3, 'calm'], [3.5, 'lookF'], [4.3, 'calm']],
  },
  {
    name: 'sniff', len: 3.6,
    keys: [[0, {}], [0.5, { head: -13, ears: 0.9, nose: 1, pitch: -3, lift: 0.25, tailUp: 3 }, 'out'], [1.3, { head: -15, ears: 0.95, nose: 0.8, pitch: -3, lift: 0.3, tailUp: 4 }], [1.5, { head: -18, ears: 1.2, nose: 0, pitch: -4, lift: 0.45, tailUp: 8 }, 'out'], [2.05, { head: -14, ears: 1, pitch: -3, lift: 0.35, tailUp: 6 }], [2.5, { head: 5, ears: -0.45, pitch: 2, lift: -0.15, tailUp: -3 }, 'io'], [3, { head: 4, ears: -0.35, pitch: 1.5, lift: -0.1, tailUp: -2 }], [3.6, {}, 'io']],
    faces: [[0, 'calm'], [0.35, 'up'], [1.45, 'hope'], [2.15, 'lid'], [2.25, 'sigh'], [3.2, 'calm']],
    gust: 1.25,
  },
  {
    name: 'feel', len: 4.4,
    keys: [[0, {}], [0.45, { sit: 1, pitch: -2, ears: 0.5, head: -4, tailUp: 4 }, 'out'], [0.95, { sit: 1, tip: 1, pitch: -3, ears: 0.8, head: -10, tailUp: 5 }, 'out'], [2.3, { sit: 1, tip: 1, pitch: -3, ears: 0.9, head: -12, tailUp: 5 }], [2.85, { sit: 1, pitch: 0, ears: -0.4, head: 3, lift: -0.1 }, 'io'], [3.6, { sit: 1, ears: -0.3, head: 2 }], [4.4, {}, 'io']],
    faces: [[0, 'calm'], [0.6, 'up'], [2.45, 'lid'], [2.55, 'sigh'], [3.9, 'calm']],
  },
  {
    name: 'yawn', len: 2.6,
    keys: [[0, {}], [0.5, { head: -15, ears: -0.6, pitch: -3, lift: 0.2, tailUp: 2 }, 'io'], [1.3, { head: -18, ears: -0.7, pitch: -4, lift: 0.3 }], [1.75, { head: 3, ears: 0.15, pitch: 0.5 }, 'io'], [2.6, {}, 'io']],
    faces: [[0, 'calm'], [0.3, 'lid'], [0.4, 'yawn'], [1.5, 'lid'], [1.62, 'blink'], [1.75, 'lid'], [1.85, 'calm']],
  },
];
// (the act going on tt seconds after it stood still, and how far into it; null in a quiet spell: a moment's quiet
// first, then the acts in turn with quiet spells between, from the nth on, so each starts at its beginning and it
// starts on a different one each time it stops; the game gives it standing spells long enough, data `rest`)
const ACT_QUIET = [1.2, 2.4];
function actAt(tt, n) {
  tt -= ACT_QUIET[0];
  for (let j = 0; j < 60 && tt >= 0; j++) {
    const x = ACTS[(n + j) % ACTS.length];
    if (tt < x.len) return { ...x, at: tt };
    tt -= x.len + ACT_QUIET[1];
  }
  return null;
}
const faceAt = (faces, at) => faces.reduce((f, [ft, nm]) => (at >= ft ? nm : f), 'calm');
const EMPTY = () => sprite('rig|blankempty', () => ({ w: 1, h: 1, shapes: [], res: 1, bare: true }));
// (a smooth hump over [s, e] of a cycle)
const bump = (u, s0, e0) => {
  const f = wrap(u - s0);
  const len = e0 - s0;
  return f < len ? (1 - Math.cos((TAU * f) / len)) / 2 : 0;
};
// (a curve from p0 to p1 leaving with slope m0, arriving with slope m1)
const herm = (p0, p1, m0, m1, v) => {
  const v2 = v * v;
  const v3 = v2 * v;
  return (2 * v3 - 3 * v2 + 1) * p0 + (v3 - 2 * v2 + v) * m0 + (-2 * v3 + 3 * v2) * p1 + (v3 - v2) * m1;
};
// A foot through the stride: planted (sliding back under the body as it goes on), then lifted and
// carried forward to land, leaving and landing at the ground's own speed, so it never jerks; `bias`
// carries it ahead early (+, a foreleg reaching out) or holds it back late (−, a hind leg trailing).
function step(u, start, duty, cyc, liftH, bias) {
  const q = wrap(u - start);
  const reach = (cyc * duty) / 2;
  if (q < duty) return { dx: reach - 2 * reach * (q / duty), lift: 0, s: q / duty, v: -1 };
  const v = (q - duty) / (1 - duty);
  const m = (-2 * reach * (1 - duty)) / duty;
  const sn = Math.sin(Math.PI * v);
  return { dx: herm(-reach, reach, m, m, v) + bias * reach * sn * sn, lift: liftH * sn ** 1.3, s: -1, v };
}
// (a bent spine: `curl` radians from one end of the body to the other, the body's outline carried round
// the arc, the back on the outside of a bunch, the belly on the outside of a stretch)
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

// ---------- One rig for a preset ----------
function rodentRig(kind) {
  const P = RODENT_PRESETS[kind];
  const s = P.scale;
  const sc = (v) => v * s;
  const scp = (p) => [sc(p[0]), sc(p[1])];
  const defs = legDefsOf({ fore: P.fore, hind: P.hind, far: P.far }, sc);
  const pawUp = sc(P.fore.w[3] * 0.45);
  const hb = sc(defs.foreN.rest[3][1]) + pawUp;
  const LF = defs.foreN.reach;
  const xs = P.body.map((p) => p[0]);
  const bodyLen = sc(Math.max(...xs) - Math.min(...xs));
  const topY = Math.min(...P.body.map((p) => p[1]));
  const neckTop = add(P.neck.base, mul(dir(P.neck.ang * D2R), P.neck.len));
  const HEAD_UP = 17.6 * FK;
  const H = hb + Math.max(sc(-topY), -sc(neckTop[1]) + HEAD_UP);
  const tailH = 0;
  const outline0 = smoothLoop(P.body, 4);
  const CURL = [-bodyLen / (sc(-topY) * 1.15), bodyLen / (sc(Math.max(...P.body.map((p) => p[1]))) * 1.15)];
  const T0 = P.tail;
  // (standing watch: how deep its body is, seen from the side, for its front seen facing us)
  const DEPTH = sc(Math.max(...P.body.map((p) => p[1])) - topY);

  // ---------- Its walk (2026-12-12, made for it) ----------
  // A lookout's brisk trot, tail up: the diagonal pairs together (near hind with far fore, then the other two), each
  // fore paw landing a hair before its hind, two paws always down, so it never hops; low neat steps on flat paws; the
  // body level, dipping a touch as each pair takes its weight and rocking a little fore and aft; the head held still
  // and high whatever the body does, like a lookout's; the thin tail held up in a curve, its tip swaying a beat
  // behind. Chasing, the same trot lengthens and quickens.
  const walkSpeed = 16;
  const CADENCE = 1.8;
  const strideW = walkSpeed / CADENCE;
  const strideB = strideW;
  const cycleOf = (r) => strideW * (1 + 0.7 * r);
  // Each paw's place in its stride (0..1, down for `duty` of it) against the stride's own beat u: the diagonal
  // pairs together, each fore paw a hair ahead of its hind. (The skeleton steps them: a paw on the ground stays
  // where it was set down; lifted, it peels off at the ground's speed, swings forward low and sets down softly.)
  const STEPAT = { hindN: 0, foreF: 0.04, hindF: 0.5, foreN: 0.54 };
  const PAIR = { hindN: 'hindF', hindF: 'hindN', foreN: 'foreF', foreF: 'foreN' };
  function patrol(u, r) {
    const duty = lerp(0.62, 0.54, r);
    const lift = LF * lerp(0.26, 0.34, r);
    // (a dip as each pair takes its weight, just after it lands: two beats a stride)
    const dip = 0.5 - 0.5 * Math.cos(TAU * 2 * (u + 0.19));
    return {
      duty,
      lift,
      rise: -sc(lerp(0.4, 0.6, r)) * dip,
      pitch: Math.sin(TAU * 2 * u - 0.5) * lerp(1.2, 2, r),
      curl: Math.sin(TAU * 2 * u) * lerp(0.03, 0.06, r),
      wave: (i) => Math.sin(TAU * u - 1.2 - i * 0.55) * lerp(5, 9, r),
    };
  }

  function skeleton(S, a) {
    const st = a.mo.rig;
    const t = a.t;
    const w = a.walkW ?? 0;
    const dt = Math.min(0.05, Math.max(0, a.dt ?? 0));
    // (following a beat behind and settling, never snapping)
    const F = (st.rdF ??= {});
    const follow = (key, goal, k, c) => {
      const f = (F[key] ??= [goal, 0]);
      for (let n = 0; n < 2; n++) {
        f[1] += ((goal - f[0]) * k - f[1] * c) * (dt / 2);
        f[0] += f[1] * (dt / 2);
      }
      return f[0];
    };
    // (an angle: the nearest way round, so a whole turn never spins it back)
    const followA = (key, goal, k, c) => (F[key] ? follow(key, F[key][0] + wrapPi(goal - F[key][0]), k, c) : follow(key, goal, k, c));
    // (each paw's own place in its stride, moved on by the ground it covered (pose: wwDu))
    const PH = (st.wwPh ??= Object.fromEntries(Object.keys(STEPAT).map((k) => [k, wrap((st.rdU ?? 0) + STEPAT[k])])));
    const FT = (st.wwFt ??= {});
    const sxNow = a.turnSx ?? 1;
    if (st.wwSx !== undefined && st.wwSx !== sxNow) {
      // (the drawing changes sides facing us: the near paw is drawn where the far one stood, so each pair trades
      // places, each paw where it is on the ground, and their places in their strides with them; the stride's beat
      // moves on half a stride to match: nothing jumps)
      for (const [n, f] of [['hindN', 'hindF'], ['foreN', 'foreF']]) {
        [PH[n], PH[f]] = [PH[f], PH[n]];
        const fn = FT[n];
        const mir = (q) => q && { ...q, x: -q.x, lx: -q.lx, tx: q.tx === undefined ? undefined : -q.tx, base: q.base === undefined ? undefined : -q.base, vb: -(q.vb ?? 0) };
        FT[n] = mir(FT[f]);
        FT[f] = mir(fn);
      }
      st.wwLast = PAIR[st.wwLast] ?? '';
      st.rdU = wrap((st.rdU ?? 0) + 0.5);
    }
    st.wwSx = sxNow;
    const du = st.wwDu ?? 0;
    st.wwDu = 0;
    for (const k of Object.keys(PH)) PH[k] = wrap(PH[k] + du);
    const gnd = -(st.wwStep ?? 0);
    st.wwStep = 0;
    const dirS = st.wwDirS ?? 1;
    // (turning round standing still, its hind feet are pinned where they stand and step round; off again once a
    // turn is over and they stand where they should)
    if ((a.turnF ?? 0) > 0 && (a.walkW ?? 0) < 0.02) st.wwPlant = true;
    const pin = Boolean(st.wwPlant);
    const u = st.rdU ?? 0;
    const r = st.rdRun ?? 0;
    const G = patrol(u, r);
    // Turning round (the rig's a.turnF: 0 seen from the side, 1 facing us): it pops up onto its hind feet the way
    // it stands watch and comes round to face us up there; its drawing changes sides while it's square to us, then
    // it drops back down onto all fours the other way. (Its own turn, never squeezed: tests/turns.test.js.)
    const tf = clamp(a.turnF ?? 0, 0, 1);
    // (the rig's turnF comes up steeply; read back as an even 0..1 over its rise (and its fall), then eased its own
    // way: up onto its hind feet first, coming round to face us as it gets there, so it is upright before it faces
    // us and nothing is half-tipped while seen from the front)
    const p = turnPace(tf);
    const upT = smoothstep(p / 0.8);
    const fr = smoothstep((p - 0.3) / 0.7);
    const sit = Math.max(clamp(S.sit, 0, 1), upT);
    const ball = clamp(S.ball, 0, 1);
    const flop = clamp(S.flop, 0, 1);
    const free = clamp(S.free, 0, 1);
    const gw = w * (1 - sit) * (1 - ball) * (1 - flop);
    // (its steps never fade out while it travels, up on its hind feet or not: shorter and quicker up there)
    const sw = w * (1 - ball) * (1 - flop);
    const amp = lerp(1, 0.55, upT);
    const half = (cycleOf(r) * G.duty) / 2;
    // (a stride's reach: none while it's held still, marking time)
    const stepR = half * amp * (st.wwTravS ?? 1);
    // The body: its spine bent, tipped (rocking with the steps, standing up), turned whole by a roll or a flip.
    const curl = clamp(S.curl + follow('curlG', G.curl * gw, 320, 26), CURL[0], CURL[1]);
    const bend = bendOf(curl, bodyLen);
    const spinA = (a.rdSpin ?? 0) * TAU;
    const pitchG = follow('pitchG', G.pitch * gw, 300, 26);
    const posture = (S.pitch + pitchG + sit * P.sitAng) * D2R;
    const th = posture + spinA;
    const bent = outline0.map((p) => bend.pt(scp(p)));
    let cen = [0, 0];
    if (ball > 0) {
      for (const p of bent) cen = add(cen, p);
      cen = mul(cen, ball / bent.length);
    }
    const local = (p) => rot(sub(bend.pt(scp(p)), cen), th);
    // (how high its spine rides: on its legs, or resting on whatever is lowest of it; standing watch, right up on
    // its hind feet with its seat off the ground; never sunk into the ground)
    let lowY = 0;
    for (const p of bent) lowY = Math.max(lowY, rot(sub(p, cen), th)[1]);
    const support = clamp(1 - Math.max(sit, ball, flop), 0, 1);
    const pLegs = hb + S.lift - clamp(S.crouch, 0, 1.2) * hb * 0.3;
    let pH = Math.max(lowY + sc(0.15), lerp(lowY + sc(0.15), pLegs, support));
    pH += sit * sc(2.6) * (1 - ball) * (1 - flop);
    const riseG = follow('rise', G.rise * gw, 300, 24);
    pH += S.hop + riseG;
    const seatNow = local(P.seat);
    const shiftX = (sc(P.seat[0]) - seatNow[0]) * sit;
    const pivot = [S.x + shiftX, -pH];
    const at = (p) => add(pivot, local(p));
    // Facing us: its middle brought over its own place (where the drawing changes sides), its outline eased from
    // the side's bean into its front: narrower at the shoulders, rounder at the hips, the same both sides.
    let FR = null;
    let pts = outline0.map(at);
    if (fr > 0) {
      let mx = 0;
      let y0 = Infinity;
      let y1 = -Infinity;
      for (const p of pts) {
        mx += p[0] / pts.length;
        y0 = Math.min(y0, p[1]);
        y1 = Math.max(y1, p[1]);
      }
      pivot[0] -= mx * fr;
      pts = outline0.map(at);
      const cx = mx * (1 - fr);
      const cy = (y0 + y1) / 2;
      FR = { cx, cy, hh: bodyLen * 0.49, wTop: DEPTH * 0.5, wBot: DEPTH * 0.64 };
      pts = pts.map((p) => {
        const an = Math.atan2(p[1] - cy, p[0] - cx);
        const hw = lerp(FR.wTop, FR.wBot, (1 + Math.sin(an)) / 2);
        const rr = 1 / Math.hypot(Math.cos(an) / hw, Math.sin(an) / FR.hh);
        return lerp2(p, [cx + Math.cos(an) * rr, cy + Math.sin(an) * rr], fr);
      });
    }
    const tangent = (x) => th + bend.ang(sc(x));
    const ground = -pawUp;
    // The head: on its neck from the chest, held still and high while it walks (the neck taking up the body's dip
    // and rock), upright when it stands; tucked in curled up; facing us, straight over its middle.
    let nb = at(P.neck.base);
    const reach = clamp(S.reach, -1, 1.2);
    const na = tangent(P.neck.base[0]) - pitchG * D2R + (P.neck.ang + 34 * Math.max(0, reach) - 30 * Math.max(0, -reach) + sit * 70 + ball * 110) * D2R;
    const nlen = sc(P.neck.len) * (1 + 0.6 * Math.max(0, reach) - 0.45 * Math.max(0, -reach) - ball * 0.4);
    let hp = add(nb, mul(dir(na), nlen));
    hp[1] += riseG * 0.85;
    let ha = followA('head', spinA + (posture - pitchG * D2R) * 0.12 + bend.ang(sc(P.neck.base[0])) * 0.4 + (S.head + ball * 46 + (a.rdLook ?? 0)) * D2R, 230, 24);
    if (FR) {
      const top = FR.cy - FR.hh;
      nb = lerp2(nb, [FR.cx, top + sc(2.4)], fr);
      hp = lerp2(hp, [FR.cx, top + sc(2.4) - nlen], fr);
      ha *= 1 - fr;
    }
    const headPt = (p) => add(hp, rot(scp(p), ha));
    const Hd = P.head;
    const mouth = headPt([Hd.teeth[0] - 0.3, Hd.teeth[1] + 0.2]);
    // The forepaws: hanging limp before its chest as it stands watch (a meerkat's paws); held up at the chest, then
    // at the mouth; rubbing the face; wound back over the head and thrown out forward.
    const dangle = at([P.fore.top[0] - 1.6, P.fore.top[1] + 4.6]);
    const chestPaw = add(nb, rot(scp([2.2, 3.6]), posture * 0.2));
    const mouthPaw = headPt([Hd.muzzle[0] - 1.4, Hd.muzzle[1] + Hd.muzzle[3] + 1.1]);
    const behind = headPt([-3, -Hd.skull[1] - 1.6]);
    const ahead = headPt([Hd.muzzle[0] + 4, Hd.muzzle[1] + 1]);
    const hk = clamp(Math.max(S.hold * 2, S.wash, Math.abs(S.throwArm)), 0, 1);
    const heldAt = (side) => {
      let p = lerp2(chestPaw, mouthPaw, clamp(S.hold * 2 - 1, 0, 1));
      const ta = S.throwArm;
      p = ta < 0 ? lerp2(p, behind, -ta) : lerp2(p, ahead, ta);
      if (S.wash > 0) {
        const ph = t * 15 + (side ? Math.PI : 0);
        const face = headPt([Hd.muzzle[0] - 2.6, -0.4 + Math.sin(ph) * 1.4]);
        p = lerp2(p, add(face, [Math.cos(ph) * sc(1.6), 0]), clamp(S.wash, 0, 1));
      }
      return side ? add(p, scp([-0.8, -0.6])) : p;
    };
    // The legs: the patrol's steps (each paw's slant changing only a little: it walks on flat paws, never rolling
    // up on its toes); standing, the hind feet flat under it; facing us, square either side of its middle.
    const Lg = {};
    for (const [k, L] of Object.entries(defs)) {
      let T = at(L.top);
      const fore = !L.hind;
      const sg = L.far ? -1 : 1;
      // (where the paw stands, still: under it on all fours; up on its hind feet, the hind feet under its seat,
      // and facing us, square either side of its middle)
      let foot = [sc(L.rest[3][0]) + (S.x + shiftX) * 0.35 * (1 - w), ground];
      let a3 = L.a3;
      const to = (q, an, k2) => {
        if (!(k2 > 0)) return;
        foot = lerp2(foot, q, k2);
        a3 = lerp(a3, an, k2);
      };
      if (!fore) {
        to([seatNow[0] + pivot[0] + sc(P.hind.bones[2][0] * 0.55) + (L.far ? sc(-0.6) : 0), ground], L.a3, sit);
        if (FR) {
          T = lerp2(T, [FR.cx + sg * FR.wBot * 0.42, FR.cy + FR.hh * 0.5], fr);
          to([FR.cx + sg * FR.wBot * 0.66, ground], sg * 0.7, fr);
        }
      }
      // Its steps. A paw on the ground stays where it was set down: each frame it moves back under the body by
      // exactly the ground the body covered along the way it's drawn facing (pose: wwStep; backward in the first
      // half of a turn round, before the drawing changes sides). Lifted, it's carried to a stride ahead the way it
      // is going: forward walking, back in a turn's first half, little quick shuffles up on its hind feet facing us.
      // So no paw ever slides on the ground: never a moonwalk (the player 2026-12-12; tests/moonwalk.test.js).
      const base = foot[0];
      const s = (FT[k] ??= { x: base, lx: base, down: true });
      // (a forepaw hanging before its chest, sat up, stands nowhere: it comes down where it stands, never chasing a
      // place it left before it sat up)
      if (fore && sit > 0.5) Object.assign(s, { x: base, lx: base, ex: undefined });
      // (how fast where it stands is moving, as the body comes round)
      if (dt > 1e-4 && s.base !== undefined) s.vb = lerp(s.vb ?? 0, (base - s.base) / dt, Math.min(1, dt * 30));
      s.base = base;
      const duty = G.duty;
      // (a paw on the ground left too far behind where it stands, or too far ahead, as when the body comes up
      // onto its hind feet or down again, steps now, unless its partner is already in the air)
      const off = (s.x - base) * dirS;
      if (sw >= 0.02 && PH[k] < duty && (off < -half * 1.15 || off > half * 1.6) && PH[PAIR[k]] < duty) PH[k] = duty;
      const q = PH[k];
      let lift = 0;
      // (how far past where it stands now a stepping hind foot is aimed, in seconds of the body still coming round:
      // turning while it sits up, its hips swing round further than its feet step)
      const LEAD = 0.08 * clamp(S.sit, 0, 1);
      if (sw < 0.02 && L.hind && pin) {
        // (turning round on the spot: the hind feet stay put while the body comes round over them, each in turn
        // stepping quickly to where it stands now, never both at once)
        // (it steps once it's well off where it should stand, or the leg can't reach it any more; the foot that
        // didn't go last first, unless the other can't reach)
        const thr = (a.turnF ?? 0) > 1e-3 ? sc(1.2) : 0.25;
        const mate = FT[PAIR[k]];
        const need = (q) => Boolean(q) && q.base !== undefined && (Math.abs(q.x - q.base) > thr || q.miss);
        const first = (st.wwLast ?? '') !== k || !need(mate) || (s.miss && !mate.miss);
        if (s.go === undefined && need(s) && mate?.go === undefined && first) Object.assign(s, { go: 0, lx: s.x });
        if (s.go !== undefined) {
          // (up first, across, then down: never dragged along the ground; the further it goes, the higher)
          // (aimed where it will stand as it lands, the body still coming round: where it stands now, moved on as
          // fast as that is moving; set once it's on its way down)
          s.go = Math.min(1, s.go + dt / 0.11);
          if (s.go < 0.75 || s.tx === undefined) s.tx = base + (s.vb ?? 0) * (0.11 * Math.max(0, 0.85 - s.go) + LEAD);
          s.x = lerp(s.lx, s.tx, smoothstep((s.go - 0.1) / 0.7));
          lift = Math.max(G.lift * 0.9, Math.abs(s.tx - s.lx) * 0.14) * Math.sin(Math.PI * s.go) ** 1.2;
          if (s.go >= 1) {
            s.go = undefined;
            s.tx = undefined;
            st.wwLast = k;
          }
        }
        s.down = s.go === undefined;
      } else if (sw < 0.02) Object.assign(s, { x: base, lx: base, down: q < duty, go: undefined });
      else if (q < duty) {
        s.down = true;
        s.x = clamp(s.x + gnd, base - half * 3, base + half * 3);
      } else {
        const v = (q - duty) / (1 - duty);
        const tan = dirS * ((-2 * stepR * (1 - duty)) / duty);
        // (lifting off from where it stands on the ground this frame, still moving at the ground's speed)
        if (s.down) Object.assign(s, { down: false, lx: s.x + gnd - tan * v, ex: undefined });
        // (a stride's own swing, leaving and landing at the ground's speed; and if it took off from somewhere other
        // than a stride behind where it stands (the body coming down off its hind feet), the difference made up in
        // the air only, set once it's on its way down: never dragged along the ground as it lifts or lands)
        if (v < 0.75 || s.ex === undefined) s.ex = base - dirS * stepR - s.lx;
        s.x = s.lx + dirS * (2 * stepR * v - ((2 * stepR) / duty) * (Math.sin(TAU * v) / TAU)) + s.ex * smoothstep((v - 0.15) / 0.7);
        const far = clamp(1 + Math.abs(s.ex) / (2 * half), 1, 1.8);
        lift = G.lift * (fore ? 1 : 0.9) * lerp(1, 0.7, upT) * far * Math.sin(Math.PI * v) ** 2;
      }
      foot = sw < 0.02 && L.hind && pin ? [s.x, ground - lift] : [lerp(base, s.x, sw), ground - lift * sw];
      // (its paws flat, tipping only a little through each step, seen from the side on all fours)
      const sv = q < duty ? -1 : (q - duty) / (1 - duty);
      a3 += gw * (sv < 0 ? lerp(0.1, -0.12, q / duty) : lerp(-0.12, 0.1, smoothstep(sv)) - 0.12 * Math.sin(Math.PI * sv));
      if (fore) {
        to(add(dangle, L.far ? scp([-0.9, -0.5]) : [0, 0]), 0.2, sit * (1 - hk));
        to(heldAt(L.far), Math.PI - 0.5, hk);
        // (the near paw held up high, feeling for a wind: straight up past its cheek, its palm to the canyon)
        if (!L.far) to(add(T, scp([2.2, -9.5])), -1.25, clamp(S.tip, 0, 1) * (1 - fr));
        // (digging: each paw in turn reached out ahead and raked back along the ground, quick; lifted going out)
        const dg = clamp(S.dig, 0, 1) * (1 - fr);
        if (dg > 0.01) {
          const ph = (a.rdMove?.t ?? 0) * TAU * 6 + (L.far ? Math.PI : 0);
          const k2 = 0.5 + 0.5 * Math.sin(ph);
          to([T[0] + sc(lerp(1, 6.6, k2)), ground - sc(0.3) - Math.max(0, Math.cos(ph)) * sc(3.4)], lerp(0.45, -0.3, k2), dg);
        }
      }
      // (off the ground: hanging from the body, paddling on its back; curled up: tucked in)
      const hang = at([L.rest[3][0] + (fore ? 1.2 : -1.6), L.rest[3][1] - (fore ? 1.4 : 2)]);
      const paddle = flop * Math.sin(t * 13 + (fore ? 0 : 1.7) + (L.far ? 2.4 : 0)) * sc(1);
      to(add(hang, [paddle, paddle * 0.6]), L.a3 - th + (fore ? 0.4 : -0.6), free * (1 - hk));
      to(at([L.top[0] * 0.55, L.top[1] + 1]), L.a3 - th, ball);
      if (FR && fore) {
        T = lerp2(T, [FR.cx + sg * FR.wTop * 0.66, FR.cy - FR.hh * 0.56], fr);
        to([FR.cx + sg * FR.wTop * 0.5, FR.cy - FR.hh * 0.22], sg * 0.1, fr * (1 - hk));
      }
      if (free < 0.5 && ball < 0.5) foot[1] = Math.min(foot[1], ground);
      let bones = placeLeg(L, T, foot, a3);
      // (a paw on the ground the leg can no longer reach, as the body comes down off its hind feet, steps next)
      s.miss = s.down && Math.hypot(bones.P[0] - foot[0], bones.P[1] - foot[1]) > 0.15;
      if (s.miss && sw >= 0.02 && PH[k] < duty && PH[PAIR[k]] < duty) PH[k] = duty;
      // (facing us, its elbows and knees come round to bend outward, the far leg the near one's mirror: nothing
      // flips as it changes sides)
      if (FR) {
        const m = (p) => [2 * FR.cx - p[0], p[1]];
        const out = { ...L, hind: true };
        const M = L.far ? placeLeg(out, m(T), m(foot), -a3) : placeLeg(out, T, foot, a3);
        bones = { ...bones, J1: lerp2(bones.J1, L.far ? m(M.J1) : M.J1, fr) };
      }
      Lg[k] = { hind: L.hind, ...bones, w: L.w, ft: foot };
    }
    if (pin && !((a.turnF ?? 0) > 1e-3) && ['hindN', 'hindF'].every((k) => FT[k]?.go === undefined && Math.abs(FT[k].x - FT[k].base) <= 0.25)) {
      st.wwPlant = false;
      st.wwLast = '';
    }
    // (after an early step, each paw eases back into its place in the stride: only a paw in the air hurries or waits;
    // and one in the air whose partner on the ground is being left behind (the body coming down off its hind feet)
    // hurries down, so the partner can step)
    if (du > 0) {
      for (const k of Object.keys(PH)) {
        if (PH[k] < G.duty) continue;
        if (sit > 0.3 && k.startsWith('fore')) continue;
        const mate = FT[PAIR[k]];
        const left = mate && mate.down && mate.base !== undefined && sw >= 0.02 ? (mate.x - mate.base) * dirS : 0;
        if (left < -half * 1.15 || left > half * 1.6) {
          PH[k] = PH[k] + dt * 4 >= 1 ? 0 : PH[k] + dt * 4;
          continue;
        }
        const gap = wrap(PH[k] - (u + STEPAT[k]) + 0.5) - 0.5;
        // (waiting, never back down to the ground before it has stepped)
        PH[k] = wrap(Math.max(G.duty, PH[k] - clamp(gap, -du * 0.6, du * 0.6)));
      }
    }
    // The ears: each on a spring, swinging with the head's turn, perked up or laid flat back.
    const E0 = (st.rdEar ??= { x: 0, v: 0, y: 0, u: 0, last: ha });
    const spin = dt > 0 ? wrapPi(ha - E0.last) / dt : 0;
    E0.last = ha;
    const earGoal = S.ears >= 0 ? S.ears * 16 : S.ears * 58;
    E0.v += ((earGoal + (a.wwEarN ?? 0) - E0.x) * 200 - E0.v * 15 - spin * 30) * dt;
    E0.x = clamp(E0.x + E0.v * dt, -80, 40);
    E0.u += ((earGoal + (a.wwEarF ?? 0) - E0.y) * 160 - E0.u * 13 - spin * 34) * dt;
    E0.y = clamp(E0.y + E0.u * dt, -80, 40);
    // The tail: a chain on springs, each piece a beat behind the one before: held up in a curve as it walks, its
    // tip swaying with the steps; laid along the ground behind as a prop when it stands; facing us, behind it.
    const tail = { kind: T0.kind };
    const rootT = at(T0.root);
    const n = T0.ang.length;
    let tp = [rootT];
    const b0 = tangent(T0.root[0]);
    const sway = (i) => Math.sin(t * 1.3 - i * 0.55) * 4 * (1 - w);
    const flick = a.rdFlick ?? 0;
    for (let i = 0; i < n; i++) {
      const f = (i + 1) / n;
      const swish = S.swish * 105 * Math.min(1, (i + 1) / 3);
      // (walking, a slow sway of its own on top of the steps' beat; gone up on its hind feet, as its steps' beat is)
      const own = Math.sin(t * 2.3 - i * 0.7) * 2.6 * gw;
      const extra = S.tailUp * f + swish + G.wave(i) * gw * (0.6 + f) + sway(i) + own + flick * 16 * Math.sin(t * 22 - i * 0.9);
      let goal = b0 + (T0.ang[i] + extra) * D2R;
      if (ball > 0) goal = lerp(goal, th + [110, 70, 30, 6, 0, -4, -14, -30][i] * D2R, ball);
      const prev = tp[tp.length - 1];
      // (never aimed into the ground: a piece that would go under it is aimed along it instead, so its spring lies
      // the tail on the ground and lifts it off again smoothly, never held down while it swings on underneath)
      const lim = -sc(T0.w[i + 1]) * 0.5 - 0.2;
      const s0 = (lim - prev[1]) / sc(T0.seg);
      if (s0 < 1 && Math.sin(goal) > s0) {
        const as = Math.asin(clamp(s0, -1, 1));
        goal = Math.cos(goal) >= 0 ? as : Math.PI - as + Math.round((goal - (Math.PI - as)) / TAU) * TAU;
      }
      const an = followA(`t${i}`, goal, (240 - i * 14) * (1 + 4 * ball), (20 - i * 0.8) * (1 + 1.2 * ball));
      const nx = add(prev, mul(dir(an), sc(T0.seg)));
      nx[1] = Math.min(nx[1], -sc(T0.w[i + 1]) * 0.5 - 0.2);
      tp.push(nx);
    }
    if (FR) {
      const rt = [FR.cx, FR.cy + FR.hh * 0.6];
      tp = tp.map((p) => lerp2(p, add(rt, [(p[0] - rootT[0]) * 0.12, (p[1] - rootT[1]) * 0.5]), fr));
    }
    tail.pts = tp;
    // The pinwheel's stick, pushed into the jumper's back: leaning back off the spine, wobbling on its own spring
    // with the body's going (it never turns: there's no wind); facing us, straight up behind its middle.
    const PW = (st.wwPin ??= { x: 0, v: 0, vx: 0, lx: pivot[0] });
    const vx = dt > 0 ? (pivot[0] - PW.lx) / dt : 0;
    const ax = dt > 0 ? (vx - PW.vx) / dt : 0;
    PW.lx = pivot[0];
    PW.vx = vx;
    PW.v += (-PW.x * 170 - PW.v * 8 - clamp(ax, -400, 400) * 0.0012 + gw * Math.cos(TAU * 2 * u) * 0.6) * dt;
    PW.x = clamp(PW.x + PW.v * dt, -0.35, 0.35);
    // (its vanes: turned by a breath of air, running down on their own, and settling to a stop with the vanes where
    // they started, coral up again; stilled at once if it turns round)
    const gust = clamp(a.wwGust ?? 0, 0, 1);
    PW.sw = PW.sw ?? 0;
    PW.sa = PW.sa ?? 0;
    if (gust > 0) PW.sw += (gust * (a.wwGustK ?? 7) - PW.sw) * 12 * gust * dt;
    else if (PW.sw > 0) {
      PW.sw = Math.max(0, PW.sw - (PW.sw * 0.9 + 3) * dt);
      const aim = Math.ceil(PW.sa / Math.PI - 1e-6) * Math.PI;
      if (PW.sw < 3) PW.sw = Math.min(PW.sw + 1.5 * dt, 3 * (aim - PW.sa), 3);
    }
    if (fr > 0.05) PW.sw = 0;
    PW.sa += PW.sw * dt;
    if (!(PW.sw > 0) && Math.abs(PW.sa - Math.round(PW.sa / Math.PI) * Math.PI) < 0.02) PW.sa = 0;
    if (fr > 0.05) PW.sa = 0;
    let pinAt = at([lerp(0.6, 2.2, sit), lerp(-5, -4.8, sit)]);
    let pinAng = lerp(tangent(0.6) - 0.42, th - sit * P.sitAng * D2R - 0.62, sit) + PW.x;
    if (FR) {
      pinAt = lerp2(pinAt, [FR.cx, FR.cy - FR.hh * 0.62], fr);
      pinAng = lerp(pinAng, 0, fr);
    }
    return {
      pivot, th, posture, at, bend, legs: Lg, nb, hp, ha, headPt, mouth, earN: E0.x, earF: E0.y,
      jaw: clamp(S.jaw, 0, 1), nose: clamp(S.nose, 0, 1), cheeks: clamp(S.cheeks, 0, 1), tail, sit, ball, flop, hk,
      pts, fr, FR, pinAt, pinAng, pinSpin: PW.sa, dangleW: sit * (1 - hk), tip: clamp(S.tip, 0, 1) * (1 - fr),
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
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  const QD = legDrawer({ C, edge });
  const { tubePath, tubeInto, poly } = QD;
  const glow = (ctx, c, r, k, col) => {
    const [cr, cg, cb] = hexRgb(col);
    const gr = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r);
    gr.addColorStop(0, `rgba(${cr},${cg},${cb},${k})`);
    gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = gr;
    ctx.fillRect(c[0] - r, c[1] - r, r * 2, r * 2);
  };
  // A forepaw: a little mitten with two finger bumps on its front; a hind foot's toes, round.
  const pawPath = (Lg, fore) => (c2, grow = 0) => {
    const d = sub(Lg.P, Lg.J2);
    const an = Math.atan2(d[1], d[0]);
    const w3 = Lg.w[3];
    const c = add(Lg.P, rot([w3 * (fore ? 0.2 : 0.1), 0], an));
    const rx = w3 * (fore ? 0.72 : 0.66) + grow;
    const ry = w3 * (fore ? 0.52 : 0.5) + grow;
    c2.moveTo(c[0] + Math.cos(an) * rx, c[1] + Math.sin(an) * rx);
    c2.ellipse(c[0], c[1], rx, ry, an, 0, TAU);
    for (const f of fore ? [-0.42, 0.34] : [-0.3, 0.12, 0.5]) {
      const q = add(c, rot([w3 * 0.6, w3 * f * 0.8], an));
      const rr = Math.max(0.2, w3 * 0.27 + grow);
      c2.moveTo(q[0] + rr, q[1]);
      c2.arc(q[0], q[1], rr, 0, TAU);
    }
  };
  // (whether a paw is over its body: there the paw is drawn once, by drawHands, with its own edge)
  const pawOver = (sk, k) => {
    const [px, py] = sk.legs[k].P;
    let inside = false;
    for (let i = 0, j = sk.pts.length - 1; i < sk.pts.length; j = i++) {
      const [xi, yi] = sk.pts[i];
      const [xj, yj] = sk.pts[j];
      if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  function drawLeg(ctx, a, mode, key) {
    const sk = a.bk;
    const k = key === 'foreN~' ? 'foreN' : key;
    const Lg = sk.legs[k];
    const far = k.endsWith('F');
    // (a near forepaw over the body: the leg drawn only off the body, its paw and forearm over it by drawHands,
    // never twice)
    if (key === 'foreN' && mode === 'fill' && pawOver(sk, k)) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-1e4, -1e4, 2e4, 2e4);
      sk.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.clip('evenodd');
      drawLeg(ctx, a, mode, 'foreN~');
      ctx.restore();
      return;
    }
    const o = (f) => ({ far: f, colour: (c) => colour(a, c), tint: (c, al) => tint(a, c, al), bodyPts: f ? null : sk.pts, foot: { path: pawPath(Lg, !Lg.hind), dark: (c2) => pawPath(Lg, !Lg.hind)(c2, -0.45), darkColour: [PAW, PAWF] }, unit: s * 0.7 });
    // (facing us, the far legs come round into the light like the near ones: the same both sides as it changes)
    if (!far || mode === 'line' || !(sk.fr > 0)) return QD.drawLeg(ctx, mode, Lg, o(far));
    QD.drawLeg(ctx, mode, Lg, o(true));
    ctx.save();
    ctx.globalAlpha *= sk.fr;
    QD.drawLeg(ctx, mode, Lg, o(false));
    ctx.restore();
  }
  // (its paws a shade darker than its legs, as a meerkat's are)
  const PAW = '#b8a282';
  const PAWF = '#9c8668';
  // A soft band across the body at body-x from x0 to x1 (body units), as a path in its frame (the bend followed).
  // (`slope`: how far its front edge leans forward with each unit down)
  const across = (sk, x0, x1, y0 = -14, y1 = 14, wav = 0, slope = 0) => {
    const n = 6;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const y = lerp(y0, y1, i / n);
      pts.push(sk.at([x1 + slope * y + wav * Math.sin(i * 1.7), y]));
    }
    for (let i = n; i >= 0; i--) pts.push(sk.at([x0 + wav * Math.sin(i * 1.3 + 0.6), lerp(y0, y1, i / n)]));
    return pts;
  };
  // The jumper: an old canyon windsock cut down, from its collar ring at the shoulders (XC) to its plain cut hem at
  // its middle (XH); white with the sock's three coral bands, a tube round its chest: lit along the back, in shade
  // under the belly.
  const XC = 8.4;
  const XS = 0.42;
  const XH = -4.2;
  const BANDS = [[XC - 4.2, XC - 2], [XC - 8.4, XC - 6.2], [XC - 12.2, XC - 10.4]];
  // The jumper itself, over whatever is under it (the body; and at its front, the foot of the neck: drawNeck paints
  // it again over the neck, so the neck comes out of the collar and no fur shows between jumper and collar).
  function paintJumper(ctx, a, sk, side, fr) {
    const jump = across(sk, XH, XC, -14, 14, 0.22, XS);
    ctx.save();
    poly(ctx, jump);
    ctx.clip();
    ctx.fillStyle = colour(a, GEAR.white.base);
    ctx.fillRect(-1e3, -1e3, 2e3, 2e3);
    for (const [x0, x1] of BANDS) {
      poly(ctx, across(sk, x0, x1));
      ctx.fillStyle = colour(a, GEAR.coral.base);
      ctx.fill();
    }
    // (round: lit along the top of the back, in shade low on the belly; facing us, lit down the middle)
    if (side > 0) {
      ctx.globalAlpha = side;
      poly(ctx, across(sk, XH - 1, XC + 1, -9, -4.4));
      ctx.fillStyle = tint(a, '#ffffff', 0.32);
      ctx.fill();
      poly(ctx, across(sk, XH - 1, XC + 1, 1.2, 9));
      ctx.fillStyle = tint(a, GEAR.coral.sh2, 0.22);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (fr > 0 && sk.FR) {
      const { cx, cy, hh, wTop, wBot } = sk.FR;
      ctx.globalAlpha = fr;
      glow(ctx, [cx + wTop * 0.2, cy - hh * 0.35], wTop * 1.2, 0.35, '#ffffff');
      for (const sg of [-1, 1]) glow(ctx, [cx + sg * wBot * 1.05, cy - hh * 0.2], wBot * 0.7, 0.3, GEAR.coral.sh2);
      ctx.globalAlpha = 1;
    }
    // a soft fold or two by the hem, where the sock bunches
    ctx.strokeStyle = tint(a, GEAR.white.sh2, 0.8);
    ctx.lineWidth = Math.max(0.4, sc(0.4));
    for (const [x, y0, y1] of [[XH + 1.4, -3, 0.6], [XH + 2.6, 0.4, 3]]) {
      ctx.beginPath();
      ctx.moveTo(...sk.at([x, y0]));
      ctx.quadraticCurveTo(...sk.at([x - 0.7, (y0 + y1) / 2]), ...sk.at([x + 0.2, y1]));
      ctx.stroke();
    }
    ctx.restore();
  }
  // The body: the sand fur lit along its back and on its round haunch, the pale belly; the meerkat's dark bands
  // across the bare back behind the jumper; the jumper. Facing us: lit down its middle, its belly pale and round.
  function drawBody(ctx, a, mode) {
    const sk = a.bk;
    poly(ctx, sk.pts);
    if (mode === 'line') return edge(ctx);
    const fr = sk.fr ?? 0;
    const side = 1 - fr;
    ctx.fillStyle = colour(a, C.base);
    ctx.fill();
    ctx.save();
    poly(ctx, sk.pts);
    ctx.clip();
    const [hx, hy, hr] = P.haunch;
    const bl = Math.max(...P.body.map((p) => p[1]));
    if (side > 0) {
      // (the back a touch greyer, lit along its top; the round haunch lit; the pale belly front to back)
      ctx.globalAlpha = side;
      poly(ctx, across(sk, -16, 14, -9, -3.2));
      ctx.fillStyle = tint(a, C.sh, 0.35);
      ctx.fill();
      glow(ctx, sk.at([hx - 0.6, hy - 2.4]), sc(hr) * 1.1, 0.7, C.lt);
      glow(ctx, sk.at([2, topYOf(2) + 2]), sc(7), 0.65, C.lt);
      for (const x of [-5, -1, 3, 7]) glow(ctx, sk.at([x, bl - 1.2]), sc(4.2), 0.6, HT.CR.base);
      glow(ctx, sk.at([hx + 3.2, bl]), sc(3.6), 0.3, C.sh);
      // the meerkat's dark bands across its back, soft, behind the jumper's hem
      ctx.lineCap = 'round';
      for (const [x, k] of [[-6.2, 1], [-8.4, 0.9], [-10.5, 0.7]]) {
        ctx.beginPath();
        const p0 = sk.at([x + 0.5, topYOf(x) - 0.4]);
        const p1 = sk.at([x - 0.3, topYOf(x) + 2.6 * k]);
        ctx.moveTo(...p0);
        ctx.lineTo(...p1);
        ctx.strokeStyle = tint(a, HT.F.deep, 0.42);
        ctx.lineWidth = sc(1.3);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (fr > 0 && sk.FR) {
      const { cx, cy, hh, wBot } = sk.FR;
      ctx.globalAlpha = fr;
      glow(ctx, [cx, cy + hh * 0.25], wBot * 1.1, 0.8, HT.CR.base);
      glow(ctx, [cx + wBot * 0.3, cy - hh * 0.4], wBot * 0.9, 0.55, C.lt);
      for (const sg of [-1, 1]) glow(ctx, [cx + sg * wBot * 1.05, cy + hh * 0.2], wBot * 0.6, 0.45, C.sh);
      ctx.globalAlpha = 1;
    }
    // the jumper
    paintJumper(ctx, a, sk, side, fr);
    // the hem: the sock's cut end, a soft line round it
    ctx.beginPath();
    const hem = across(sk, XH, XH, -14, 14, 0.22).slice(7);
    hem.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
    ctx.strokeStyle = tint(a, GEAR.white.sh2, 0.95);
    ctx.lineWidth = Math.max(0.6, sc(0.7));
    ctx.stroke();
    ctx.restore();
  }
  function topYOf(x) {
    // (the back's height above the spine at x, read off the outline)
    let best = 0;
    for (const p of P.body) if (p[1] < best && Math.abs(p[0] - x) < 6) best = p[1];
    return best;
  }
  // The neck, and over its foot the jumper's collar: the windsock's grey ring round where its head comes out.
  function drawNeck(ctx, a, mode) {
    const sk = a.bk;
    const pts = [sk.nb, lerp2(sk.nb, sk.hp, 0.5), sk.hp];
    tubePath(ctx, pts, pts.map(() => sc(P.neck.w)));
    if (mode === 'line') return edge(ctx);
    ctx.fillStyle = colour(a, C.base);
    ctx.fill('nonzero');
    // (its throat pale, its nape lit)
    ctx.save();
    tubePath(ctx, pts, pts.map(() => sc(P.neck.w)));
    ctx.clip('nonzero');
    glow(ctx, lerp2(sk.nb, sk.hp, 0.4), sc(P.neck.w) * 0.8, 0.6, HT.CR.base);
    ctx.restore();
    // the jumper again over the neck's foot, on the body: the neck comes out of the collar, no fur between
    ctx.save();
    poly(ctx, sk.pts);
    ctx.clip();
    paintJumper(ctx, a, sk, 1 - (sk.fr ?? 0), sk.fr ?? 0);
    ctx.restore();
    // the collar: the sock's ring round the neck's foot, along the jumper's front edge (only on the body and neck)
    // (the body's outline traced the same way round as the neck's rounds, clockwise, so where the two overlap the
    // clip keeps it: traced the other way, the overlap dropped out and the neck's fur showed through the collar)
    ctx.save();
    const area = sk.pts.reduce((n2, [x, y], i) => {
      const [x2, y2] = sk.pts[(i + 1) % sk.pts.length];
      return n2 + x * y2 - x2 * y;
    }, 0);
    poly(ctx, area < 0 ? [...sk.pts].reverse() : sk.pts);
    tubeInto(ctx, pts, pts.map(() => sc(P.neck.w) + 1));
    ctx.clip('nonzero');
    const c0 = sk.at([XC - XS * 7, -7]);
    const c1 = sk.at([XC + XS * 4.6, 4.6]);
    const fr = sk.fr ?? 0;
    const FRc = sk.FR;
    const p0 = FRc ? lerp2(c0, [FRc.cx - FRc.wTop * 0.95, FRc.cy - FRc.hh + sc(2.6)], fr) : c0;
    const p1 = FRc ? lerp2(c1, [FRc.cx + FRc.wTop * 0.95, FRc.cy - FRc.hh + sc(2.6)], fr) : c1;
    const mid = lerp2(p0, p1, 0.5);
    const bow = FRc ? sc(0.9) * fr : 0;
    const ring = [p0, [mid[0], mid[1] + bow], p1];
    ctx.lineCap = 'round';
    for (const [wd, col] of [[sc(2.2) + 1.4, GEAR.ring.dk], [sc(2.2), GEAR.ring.sh], [sc(1.3), GEAR.ring.base], [sc(0.5), GEAR.ring.hi]]) {
      ctx.beginPath();
      ctx.moveTo(...ring[0]);
      ctx.quadraticCurveTo(...ring[1], ...ring[2]);
      ctx.strokeStyle = colour(a, col);
      ctx.lineWidth = wd;
      ctx.stroke();
    }
    ctx.restore();
  }
  // The head's shape, in its own frame: the skull, the muzzle, the cheeks (puffing with `cheeks`),
  // and the chin, dropping as the jaw opens.
  const Hd = P.head;
  function headShape(c2, sk) {
    const [rx, ry] = Hd.skull.map(sc);
    const [mx, my, mrx, mry] = Hd.muzzle.map(sc);
    const [cx, cy, crx, cry] = Hd.cheek.map(sc);
    const puff = 1 + sk.cheeks * (Hd.pouch ?? 0.15);
    const [tx, ty] = Hd.teeth.map(sc);
    c2.moveTo(rx, 0);
    c2.ellipse(0, 0, rx, ry, 0, 0, TAU);
    c2.moveTo(mx + mrx, my);
    c2.ellipse(mx, my, mrx, mry, 0, 0, TAU);
    c2.moveTo(cx + crx * puff, cy + (puff - 1) * cry * 0.4);
    c2.ellipse(cx, cy + (puff - 1) * cry * 0.4, crx * puff, cry * puff, 0, 0, TAU);
    const chin = [tx - sc(1.8), ty + sc(0.2) + sk.jaw * sc(1.3)];
    c2.moveTo(chin[0] + sc(2.2), chin[1]);
    c2.ellipse(chin[0], chin[1], sc(2.2), sc(1.4), 0, 0, TAU);
  }
  // (the meerkat's head: painted in head.js, in the head's frame)
  function drawHead(ctx, a, mode) {
    const sk = a.bk;
    ctx.save();
    ctx.translate(...sk.hp);
    ctx.rotate(sk.ha);
    drawHeadArt(ctx, mode, Math.min(0.85, (a.flash ?? 0) * 6), a.wwFace ?? 'calm', sk.fr ?? 0);
    ctx.restore();
  }
  function drawHeadBase(ctx, a, mode) {
    const sk = a.bk;
    ctx.save();
    ctx.translate(...sk.hp);
    ctx.rotate(sk.ha);
    ctx.beginPath();
    headShape(ctx, sk);
    if (mode === 'line') {
      edge(ctx);
      ctx.restore();
      return;
    }
    ctx.fillStyle = colour(a, C.base);
    ctx.fill('nonzero');
    const [rx, ry] = Hd.skull.map(sc);
    const [mx, my, mrx, mry] = Hd.muzzle.map(sc);
    const [cx, cy, crx, cry] = Hd.cheek.map(sc);
    const [nx, ny, nr] = Hd.nose.map(sc);
    const [tx, ty, th0] = Hd.teeth.map(sc);
    ctx.save();
    ctx.beginPath();
    headShape(ctx, sk);
    ctx.clip('nonzero');
    glow(ctx, [-rx * 0.15, -ry * 0.45], rx * 0.85, 0.95, C.lt);
    glow(ctx, [cx + crx * 0.1, cy + cry * 0.1], crx * (0.9 + sk.cheeks * 0.4), 0.8, '#ffffff');
    glow(ctx, [mx, my - mry * 0.3], mrx * 0.9, 0.7, '#ffffff');
    glow(ctx, [-rx * 0.62, ry * 0.4], ry * 0.6, 0.4, C.sh);
    ctx.restore();
    // the mouth: a small gap opening under the nose, the buck teeth at its top
    const nz = sk.nose * Math.sin(a.t * 40) * sc(0.22);
    if (sk.jaw > 0.04) {
      ctx.beginPath();
      ctx.ellipse(tx - sc(0.5), ty + sc(0.3) + sk.jaw * sc(0.5), sc(1.3), sk.jaw * sc(0.9) + sc(0.2), 0, 0, TAU);
      ctx.fillStyle = colour(a, C.mouth);
      ctx.fill();
    }
    const tH = th0 * (0.55 + 0.45 * sk.jaw);
    for (const ox of [-0.62, 0.06]) {
      const x0 = tx + ox * sc(1.2) * (th0 / sc(1.5)) - sc(0.2);
      const wT = sc(0.62) * (th0 / sc(1.5));
      ctx.beginPath();
      ctx.moveTo(x0, ty - sc(0.4));
      ctx.lineTo(x0 + wT, ty - sc(0.4));
      ctx.lineTo(x0 + wT, ty - sc(0.4) + tH - wT * 0.4);
      ctx.quadraticCurveTo(x0 + wT, ty - sc(0.4) + tH, x0 + wT * 0.5, ty - sc(0.4) + tH);
      ctx.quadraticCurveTo(x0, ty - sc(0.4) + tH, x0, ty - sc(0.4) + tH - wT * 0.4);
      ctx.closePath();
      ctx.fillStyle = colour(a, C.tooth);
      ctx.fill();
      ctx.strokeStyle = colour(a, C.sh);
      ctx.lineWidth = Math.max(0.3, sc(0.3));
      ctx.stroke();
    }
    // the split lip from the nose down to the teeth
    ctx.strokeStyle = colour(a, C.deep);
    ctx.lineWidth = Math.max(0.35, sc(0.4));
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(nx - sc(0.3), ny + nr * 0.7 + nz);
    ctx.quadraticCurveTo(nx - sc(0.5), ty - sc(0.9), tx - sc(0.9), ty - sc(0.5));
    ctx.stroke();
    // the nose: a soft rounded triangle, twitching
    ctx.beginPath();
    ctx.moveTo(nx - nr * 1.1, ny - nr * 0.5 + nz);
    ctx.quadraticCurveTo(nx, ny - nr * 1.2 + nz, nx + nr * 1.05, ny - nr * 0.45 + nz);
    ctx.quadraticCurveTo(nx + nr * 0.6, ny + nr * 0.9 + nz, nx - nr * 0.1, ny + nr * 0.8 + nz);
    ctx.quadraticCurveTo(nx - nr * 0.9, ny + nr * 0.6 + nz, nx - nr * 1.1, ny - nr * 0.5 + nz);
    ctx.fillStyle = colour(a, C.nose);
    ctx.fill();
    glow(ctx, [nx - nr * 0.2, ny - nr * 0.35 + nz], nr * 0.6, 0.7, '#ffffff');
    // faint whiskers fanning from the muzzle, twitching with the nose
    ctx.strokeStyle = colour(a, C.guide);
    ctx.lineWidth = Math.max(0.3, sc(0.32));
    for (let i = 0; i < 3; i++) {
      const y0 = my + mry * (0.05 + i * 0.22);
      const x0 = mx + mrx * 0.35;
      const sp = (i - 1) * 0.22 + nz * 0.4;
      const L = sc(5.4) - i * sc(0.6);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x0 + L * 0.5, y0 + L * (sp - 0.04), x0 + L * Math.cos(sp), y0 + L * Math.sin(sp) + sc(0.5));
      ctx.stroke();
    }
    // the soft line where the eyes go
    ctx.strokeStyle = colour(a, C.guide);
    ctx.lineWidth = Math.max(0.35, sc(0.45));
    ctx.beginPath();
    ctx.moveTo(rx * 0.12, -ry * 0.08);
    ctx.quadraticCurveTo(rx * 0.42, -ry * 0.24, rx * 0.7, -ry * 0.05);
    ctx.stroke();
    ctx.restore();
  }
  // An ear, in the head's frame: from its base on the skull along its angle.
  function earPath(c2, base, an, grow = 0) {
    const E0 = P.ears;
    const L = sc(E0.len) + grow;
    const W = sc(E0.w) / 2 + grow;
    const R = (p) => add(base, rot(p, an));
    if (E0.kind === 'tall') {
      const p = [[0, -W], [L * 0.55, -W * 0.95], [L * 0.95, -W * 0.45], [L, 0], [L * 0.92, W * 0.5], [L * 0.5, W * 0.85], [0, W]].map(R);
      c2.moveTo(...p[0]);
      c2.quadraticCurveTo(...p[1], ...p[2]);
      c2.quadraticCurveTo(...p[3], ...p[4]);
      c2.quadraticCurveTo(...p[5], ...p[6]);
      c2.closePath();
      if (E0.tuft) {
        const tf = sc(E0.tuft);
        tubeInto(c2, [R([L * 0.7, -W * 0.1]), R([L + tf * 0.5, -tf * 0.25]), R([L + tf, -tf * 0.55])], [W * 1.1 + grow * 2, W * 0.7 + grow * 2, W * 0.32 + grow * 2]);
      }
    } else {
      const k = E0.kind === 'big' ? 0.52 : 0.6;
      const c = R([L * k, 0]);
      c2.moveTo(c[0] + L * k, c[1]);
      c2.ellipse(c[0], c[1], L * k, W, an, 0, TAU);
    }
  }
  // (the meerkat's ears: painted in head.js, on the base's ear springs)
  function drawEar(ctx, a, mode, side) {
    const sk = a.bk;
    const far = side === 'far';
    ctx.save();
    ctx.translate(...sk.hp);
    ctx.rotate(sk.ha);
    drawEarArt(ctx, mode, far, Math.min(0.85, (a.flash ?? 0) * 6), sk.fr ?? 0, ((far ? sk.earF : sk.earN) * D2R) * 0.6);
    ctx.restore();
  }
  function drawEarBase(ctx, a, mode, side) {
    const sk = a.bk;
    const E0 = P.ears;
    const far = side === 'far';
    const base = scp(far ? E0.far : E0.near);
    const an = (E0.ang + (far ? sk.earF : sk.earN) + (far ? -8 : 0)) * D2R;
    ctx.save();
    ctx.translate(...sk.hp);
    ctx.rotate(sk.ha);
    ctx.beginPath();
    earPath(ctx, base, an);
    if (mode === 'line') {
      edge(ctx);
      ctx.restore();
      return;
    }
    ctx.fillStyle = colour(a, far ? C.sh : C.base);
    ctx.fill('nonzero');
    // the pale inside, off the base
    const L = sc(E0.len);
    const W = sc(E0.w) / 2;
    ctx.save();
    ctx.beginPath();
    earPath(ctx, base, an);
    ctx.clip('nonzero');
    const k = E0.kind === 'tall' ? 0.5 : E0.kind === 'big' ? 0.52 : 0.62;
    const ic = add(base, rot([L * k + sc(0.4), W * 0.1], an));
    ctx.beginPath();
    ctx.ellipse(ic[0], ic[1], L * k * (E0.kind === 'tall' ? 0.8 : 0.72), W * 0.62, an, 0, TAU);
    ctx.fillStyle = far ? tint(a, C.deep, 0.5) : colour(a, C.inner);
    ctx.fill();
    if (!far) glow(ctx, add(base, rot([L * 0.2, -W * 0.5], an)), W * 1.1, 0.6, C.lt);
    ctx.restore();
    ctx.restore();
  }
  // The tail: thin, thick at the root, lit along its top, and its tip dark, as every meerkat's is.
  function drawTail(ctx, a, mode) {
    const sk = a.bk;
    const sp = smoothChain(sk.tail.pts, 3);
    const wl = sp.map((_, i) => {
      const f = (i / (sp.length - 1)) * (T0.w.length - 1);
      const j = Math.min(T0.w.length - 2, Math.floor(f));
      return sc(lerp(T0.w[j], T0.w[j + 1], f - j));
    });
    tubePath(ctx, sp, wl);
    if (mode === 'line') return edge(ctx);
    ctx.fillStyle = colour(a, C.base);
    ctx.fill('nonzero');
    ctx.save();
    tubePath(ctx, sp, wl);
    ctx.clip('nonzero');
    tubePath(ctx, sp.map((p) => add(p, [0, sc(0.5)])), wl.map((v) => v * 0.6));
    ctx.fillStyle = tint(a, C.sh, 0.7);
    ctx.fill('nonzero');
    tubePath(ctx, sp.map((p) => add(p, [0, -sc(0.35)])), wl.map((v) => v * 0.4));
    ctx.fillStyle = tint(a, C.lt, 0.8);
    ctx.fill('nonzero');
    // (the dark tip: its last third, fading in)
    const k0 = Math.floor(sp.length * 0.66);
    for (let i = k0; i < sp.length; i++) {
      const al = smoothstep((i - k0) / (sp.length * 0.14));
      ctx.beginPath();
      ctx.arc(sp[i][0], sp[i][1], wl[i] / 2 + 0.6, 0, TAU);
      ctx.fillStyle = tint(a, HT.M.base, al);
      ctx.fill();
    }
    ctx.restore();
  }
  // The forepaws held up in front of it (and both, facing us): wherever one lies over the body or the face, its own
  // soft deeper edge, the same all round, so it reads as one little hand.
  function drawHands(ctx, a, mode) {
    const sk = a.bk;
    if (mode === 'line') return;
    // (only while a paw is truly up, or hanging before its chest as it stands; fading as it comes down, so a leg
    // standing on the ground never shows on the body)
    const up = Math.max(smoothstep((sk.hk - 0.45) / 0.3), smoothstep((sk.dangleW - 0.5) / 0.4));
    // (a paw over its body is drawn here whole, whatever else: its leg leaves it out, drawLeg)
    const upN = pawOver(sk, 'foreN') ? 1 : Math.max(up, smoothstep(((sk.tip ?? 0) - 0.45) / 0.3));
    const upF = (pawOver(sk, 'foreF') ? 1 : up) * (sk.fr ?? 0);
    if (upN > 0.01) drawHand(ctx, a, sk, 'foreN', upN);
    if (upF > 0.01) drawHand(ctx, a, sk, 'foreF', upF);
    if (sk.nutAt) drawNut(ctx, sk.nutAt, sk.nutSpin ?? 0);
  }
  function drawHand(ctx, a, sk, key, up) {
    const Lg = sk.legs[key];
    const [lp, lw] = QD.limb([Lg.J1, Lg.J2, Lg.P], [Lg.w[1], Lg.w[2], Lg.w[3]], 4);
    const hand = (grow) => {
      tubePath(ctx, lp, lw, grow);
      pawPath(Lg, true)(ctx, grow);
    };
    const paint = () => {
      // (first its colour a touch wider, over any line drawn under it, then its edge, then itself)
      hand(1.2);
      ctx.fillStyle = colour(a, C.base);
      ctx.fill('nonzero');
      hand(0);
      if (!noLines()) {
        ctx.strokeStyle = colour(a, C.deep);
        ctx.lineWidth = 1.7;
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
      ctx.fill('nonzero');
      ctx.save();
      hand(0);
      ctx.clip('nonzero');
      // (round, not flat: shaded along its underside, lit on its knuckles)
      glow(ctx, add(lerp2(Lg.J2, Lg.P, 0.4), [0, Lg.w[2] * 0.5]), Lg.w[2] * 1.3, 0.55, C.sh);
      glow(ctx, add(Lg.P, [Lg.w[3] * 0.2, -Lg.w[3] * 0.3]), Lg.w[3] * 1.1, 0.9, C.lt);
      ctx.restore();
    };
    const headPath = () => {
      ctx.save();
      ctx.translate(...sk.hp);
      ctx.rotate(sk.ha);
      ctx.beginPath();
      headShape(ctx, sk);
      ctx.restore();
    };
    ctx.save();
    ctx.globalAlpha = up;
    // over the body
    ctx.save();
    poly(ctx, sk.pts);
    ctx.clip();
    paint();
    ctx.restore();
    // over the head and the neck, off the body
    ctx.save();
    headPath();
    tubeInto(ctx, [sk.nb, sk.hp], [sc(P.neck.w), sc(P.neck.w)]);
    ctx.clip('nonzero');
    poly(ctx, sk.pts);
    ctx.rect(-1e4, -1e4, 2e4, 2e4);
    ctx.clip('evenodd');
    paint();
    ctx.restore();
    ctx.restore();
  }
  // A nut: an acorn (a cap over a round nut), a striped seed, or a berry.
  function drawNut(ctx, [x, y], spin) {
    const r = sc(1.7);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = OUTLINE;
    ctx.lineJoin = 'round';
    if (P.nut === 'acorn') {
      ctx.beginPath();
      ctx.ellipse(0, r * 0.25, r * 0.85, r * 1.05, 0, 0, TAU);
      ctx.fillStyle = C.sh;
      ctx.stroke();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.45, r * 1.05, r * 0.55, 0, Math.PI, TAU);
      ctx.lineTo(r * 1.05, -r * 0.3);
      ctx.lineTo(-r * 1.05, -r * 0.3);
      ctx.closePath();
      ctx.fillStyle = C.deep;
      ctx.stroke();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.95);
      ctx.lineTo(r * 0.15, -r * 1.35);
      ctx.stroke();
    } else if (P.nut === 'seed') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.2);
      ctx.quadraticCurveTo(r * 0.95, -r * 0.2, 0, r * 1.1);
      ctx.quadraticCurveTo(-r * 0.95, -r * 0.2, 0, -r * 1.2);
      ctx.fillStyle = C.sh;
      ctx.stroke();
      ctx.fill();
      ctx.strokeStyle = C.lt;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.9);
      ctx.lineTo(0, r * 0.8);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fillStyle = C.deep;
      ctx.stroke();
      ctx.fill();
      glow(ctx, [-r * 0.3, -r * 0.35], r * 0.55, 0.9, '#ffffff');
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.3, -r * 1.5, r * 0.7, -r * 1.4);
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- Effects: its own (2026-12-12), soft and round, never spiky: its windsock's white and coral, the
  // canyon's sand ----------
  const FXC = { white: '#fffaf2', coral: '#ef8466', sand: '#f2dab4', sandEdge: '#d6b086', sandDk: '#c99c6c' };
  const puffAt = (ctx, x, y, r, alpha, fill = FXC.sand, edge = FXC.sandEdge) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.strokeStyle = edge;
    ctx.lineWidth = Math.max(0.4, r * 0.14);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
    glow(ctx, [x - r * 0.3, y - r * 0.35], r * 0.5, 0.7 * alpha, '#ffffff');
  };
  const feetAt = (sk) => lerp2(sk.legs.hindN.P, sk.legs.foreN.P, 0.5);
  function drawFx(ctx, m, a) {
    const sk = a.bk;
    const mv = a.rdMove?.mv;
    const t = a.rdMove?.t ?? 0;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Braced: the dust kicked up round its feet as it digs in.
    const bp = (a.now - (m.braceAt ?? -9)) / 0.45;
    if (m.hp > 0 && bp >= 0 && bp < 1) {
      const [gx] = feetAt(sk);
      const e = 1 - (1 - bp) ** 2;
      for (let i = 0; i < 4; i++) {
        const side = i < 2 ? -1 : 1;
        puffAt(ctx, gx + side * sc(2.4 + (i % 2) * 3.4) * (0.4 + e), -sc(1 + (i % 2)) - e * sc(2.2), sc(1.2 + (i % 2) * 0.6) * (0.6 + 0.6 * e), (1 - bp) * 0.85);
      }
    }
    if (!mv) return ctx.restore();
    // Its bark: soft round rings out from its mouth, one after another, white with a coral line inside.
    for (const r0 of mv.rings ?? []) {
      const [mx, my] = sk.mouth;
      for (let i = 0; i < 3; i++) {
        const q = (t - r0 - i * 0.05) / 0.3;
        if (q < 0 || q >= 1) continue;
        const e = 1 - (1 - q) ** 2;
        const r = sc(2 + e * 7);
        const cx = mx + sc(0.6) + e * sc(5 + i * 2.5);
        ctx.globalAlpha = (1 - q) ** 1.3;
        ctx.strokeStyle = FXC.white;
        ctx.lineWidth = sc(1.35) * (1 - q * 0.5);
        ctx.beginPath();
        ctx.arc(cx, my, r, -0.8, 0.8);
        ctx.stroke();
        ctx.strokeStyle = FXC.coral;
        ctx.lineWidth = sc(0.45);
        ctx.beginPath();
        ctx.arc(cx - sc(0.7), my, r * 0.9, -0.62, 0.62);
        ctx.stroke();
      }
    }
    // Its dig: each stroke flings a little spray of sand out ahead, in an arc, landing and settling.
    (mv.sand ?? []).forEach((s0, n) => {
      const q = (t - s0) / 0.42;
      if (q < 0 || q >= 1) return;
      const P = sk.legs[n % 2 ? 'foreF' : 'foreN'].P;
      for (let i = 0; i < 4; i++) {
        const vx = sc(10 + i * 5);
        const hgt = sc(4.5 + ((i + n) % 3) * 1.6);
        const x = P[0] + sc(1) + vx * q;
        const y = Math.min(-sc(1), P[1] - sc(0.6) - hgt * 4 * q * (1 - q) + sc(1.2) * q);
        puffAt(ctx, x, y, sc(1.05 + ((i + n) % 2) * 0.45) * (1 - q * 0.3), (1 - q) ** 0.7, i % 2 ? FXC.sand : '#ead0a6', FXC.sandDk);
      }
    });
    // Its huff: three ribbons of wind streaming out from its mouth, each curling over at its tip, white with a band
    // of coral like its windsock's stripes; drawn out, then trailing away.
    if (mv.wind) {
      const [w0, w1] = mv.wind;
      const q = (t - w0) / (w1 - w0 + 0.3);
      if (q >= 0 && q < 1) {
        const [mx, my] = sk.mouth;
        for (let i = 0; i < 3; i++) {
          const L = sc(26 + i * 5);
          const h0 = clamp(q * 2.4 - i * 0.12, 0, 1);
          const head = 1 - (1 - h0) ** 2;
          const tail = Math.max(0, (q - 0.42) / 0.58);
          if (head <= tail) continue;
          const sg = i - 1;
          const at = (u) => [mx + sc(1.2) + u * L, my + sg * sc(3.4) * u + Math.sin(u * 5.5 + i * 1.7 - q * 5) * sc(1) * u];
          const N = 14;
          ctx.globalAlpha = 0.9 * (1 - q) ** 0.6;
          for (let k = 0; k < N; k++) {
            const u0 = lerp(tail, head, k / N);
            const u1 = lerp(tail, head, (k + 1) / N);
            const mid = (u0 + u1) / 2;
            ctx.strokeStyle = mid > 0.42 && mid < 0.56 ? FXC.coral : FXC.white;
            ctx.lineWidth = sc(1.9) * (1 - 0.55 * mid);
            ctx.beginPath();
            ctx.moveTo(...at(u0));
            ctx.lineTo(...at(u1));
            ctx.stroke();
          }
          // (the curl at its tip, turning over away from the middle one)
          const [hx, hy] = at(head);
          const cr2 = sc(2);
          const dn = sg >= 0 ? 1 : -1;
          ctx.strokeStyle = FXC.white;
          ctx.lineWidth = sc(1);
          ctx.beginPath();
          ctx.arc(hx, hy + dn * cr2, cr2, -dn * Math.PI / 2, -dn * Math.PI / 2 + dn * Math.PI * 1.3 * Math.min(1, head * 1.5), dn < 0);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // ---------- The rig ----------
  function moveNow(m, a, st) {
    if (m.act && RODENT_MOVES[m.act.name]) {
      const mv = RODENT_MOVES[m.act.name];
      const T = a.now - m.act.at;
      if (T >= 0 && T < mv.anticT + lengthOf(mv)) {
        const t = T - mv.anticT;
        return [mv, t, t < 0 ? (mv.anticT > 0 ? Math.min(1, T / mv.anticT) : 1) : 1];
      }
    }
    if (a.ph.antic > 0 || a.ph.since >= 0) {
      if (!st.rdAtk) {
        const pool = m.def.moves ?? POOL;
        st.rdN = (st.rdN ?? m.uid) + 1;
        st.rdPick = m.move ?? pool[st.rdN % pool.length];
      }
      st.rdAtk = true;
      const mv = RODENT_MOVES[st.rdPick];
      if (mv) return a.ph.since >= 0 ? [mv, a.ph.since, 1] : [mv, -(1 - a.ph.antic) * mv.anticT, a.ph.antic];
    } else st.rdAtk = false;
    // (an attack plays to its end, past the game's window for it, never cut off half-way)
    const atk = RODENT_MOVES[st.rdPick];
    const since = a.now - (m.attackAt ?? -9);
    if (m.hp > 0 && atk && since >= 0 && since < lengthOf(atk)) return [atk, since, 1];
    // (braced against a string of blows, world/mobs.js BRACE: dug in, no flinch)
    if (m.hp > 0 && m.braceUntil > a.now) return [RODENT_MOVES.brace, a.now - (m.braceAt ?? a.now), 1];
    if (m.hp > 0 && (a.hurtAgo ?? 9) < lengthOf(RODENT_MOVES.hurt)) return [RODENT_MOVES.hurt, a.hurtAgo, 1];
    // (pleased: from its beginning once the attack that landed has played out)
    const g0 = m.gloatAt ?? -9;
    const end = atk && g0 >= (m.attackAt ?? -9) - 0.05 ? Math.max(g0, (m.attackAt ?? -9) + lengthOf(atk)) : g0;
    const gl = a.now - end;
    if (m.hp > 0 && gl >= 0 && gl < lengthOf(RODENT_MOVES.proud)) return [RODENT_MOVES.proud, gl, 1];
    return [null, 0, 0];
  }
  const live = (name, draw) => ({ name, draw });
  const seq = [
    live('earF', (ctx, a, mode) => drawEar(ctx, a, mode, 'far')),
    live('tail', drawTail),
    live('foreF', (ctx, a, mode) => drawLeg(ctx, a, mode, 'foreF')),
    live('hindF', (ctx, a, mode) => drawLeg(ctx, a, mode, 'hindF')),
    live('pin', (ctx, a, mode) => drawPinwheel(ctx, mode, a.bk.pinAt, a.bk.pinAng, a.bk.fr ?? 0, Math.min(0.85, (a.flash ?? 0) * 6), a.bk.pinSpin ?? 0)),
    live('body', drawBody),
    live('hindN', (ctx, a, mode) => drawLeg(ctx, a, mode, 'hindN')),
    live('foreN', (ctx, a, mode) => drawLeg(ctx, a, mode, 'foreN')),
    live('neck', drawNeck),
    live('earN', (ctx, a, mode) => drawEar(ctx, a, mode, 'near')),
    live('head', drawHead),
    live('hands', drawHands),
  ];
  // (and its joints, for the walk checks to follow: the body, and the near and far hind feet with their slant)
  const footJoint = (k) => ({ name: k === 'hindN' ? 'footN' : 'footF', parent: null, at: (S, a) => a.bk?.legs[k].P ?? [0, 0], rot: (S, a) => (a.bk ? Math.atan2(a.bk.legs[k].P[1] - a.bk.legs[k].J2[1], a.bk.legs[k].P[0] - a.bk.legs[k].J2[0]) : 0) });
  // (each part named for the part check, tools/partcheck.html, which draws parts alone, hides them, or leaves the
  // outlines out: render/partview.js)
  const layer = (p, mode) => ({
    name: mode === 'line' ? p.name : `${p.name}~b`,
    parent: null,
    at: () => [0, 0],
    pivot: [0, 0],
    s: EMPTY,
    paint: (ctx, a) => {
      if (!shown(p.name)) return;
      if (mode === 'line' && noLines()) return;
      p.draw(ctx, a, mode);
    },
  });
  const parts = [...seq.map((p) => layer(p, 'line')), ...seq.map((p) => layer(p, 'fill')),
    { name: 'torso', parent: null, at: (S, a) => a.bk?.pivot ?? [0, 0], rot: (S, a) => a.bk?.th ?? 0 }, footJoint('hindN'), footJoint('hindF')];
  const RW = Math.ceil(bodyLen * 3.4 + sc(30));
  const RH = Math.ceil((H + tailH) * 2.8);
  const rig = makeRig({
    w: RW,
    h: RH,
    soft: true,
    stride: strideB,
    recover: 1.4,
    springs: Object.fromEntries(CH.map((c) => [c, c === 'jaw' ? [520, 34] : c === 'nose' ? [600, 30] : c === 'ears' ? [240, 22] : c === 'head' || c === 'reach' ? [200, 24] : c === 'hold' || c === 'wash' || c === 'throwArm' ? [230, 25] : [170, 21]])),
    walkStiff: { x: [400, 36], lift: [900, 60], pitch: [400, 38], curl: [400, 38], head: [260, 28] },
    fast: CH.filter((c) => !['head', 'tailUp', 'ears', 'nose'].includes(c)),
    fastNow: (m, a) => Boolean(a.mo.rig?.rdActive),
    kick: { pitch: -36, head: 44, curl: 2 },
    // (turning round: up onto its hind feet to face us, never a flip; no kick as it starts)
    turn: 0.85,
    turnKick: {},
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const t = a.t + (m.uid % 7) * 1.1;
      const dt = Math.max(0, a.dt ?? 0);
      const odo = m.odo ?? 0;
      // (its pace moves on only as time does: drawn again at the same moment, it is drawn the same)
      const d = Math.min(cycleOf(1) * 0.5, Math.abs(odo - (st.rdOdo ?? odo)));
      if (dt > 1e-4) {
        st.rdV = (st.rdV ?? 0) + (Math.min(400, d / dt) - (st.rdV ?? 0)) * Math.min(1, dt * 5);
        st.rdRun = clamp((st.rdV - walkSpeed * 1.15) / (walkSpeed * 0.9), 0, 1);
      }
      st.rdOdo = odo;
      // (which way it's going along the way it's drawn facing: +1 forward, -1 backward, as in the first half of a
      // turn round before the drawing changes sides; the skeleton moves its paws on the ground back by exactly
      // this much. Eased for the paws in the air, so one already stepping turns back over a few frames.)
      const sx = a.turnSx ?? 1;
      const dxw = m.x - (st.wwPx ?? m.x);
      st.wwPx = m.x;
      if (st.wwPsx !== undefined && st.wwPsx !== sx) st.wwDirS = -(st.wwDirS ?? 1);
      st.wwPsx = sx;
      if (Math.abs(dxw) > 1e-4) st.wwDir = Math.sign(dxw) * sx;
      st.wwDirS = clamp((st.wwDirS ?? 1) + ((st.wwDir ?? 1) - (st.wwDirS ?? 1)) * Math.min(1, dt * 14), -1, 1);
      st.wwStep = (st.wwStep ?? 0) + d * (st.wwDir ?? 1);
      // (its stride moves on exactly as far as it went: up on its hind feet turning round, in shorter quicker steps.
      // Held where it is while it turns round (the game's world/mobs.js turnAndEase), still walking, it marks time:
      // stepping on the spot, each paw put back down where it stands)
      const upT = smoothstep(turnPace(clamp(a.turnF ?? 0, 0, 1)) / 0.8);
      if (dt > 1e-4) st.wwTrav = clamp(d / (dt * walkSpeed * 0.5), 0, 1);
      const trav = st.wwTrav ?? 1;
      if (dt > 1e-4) st.wwTravS = lerp(st.wwTravS ?? trav, trav, Math.min(1, dt * 10));
      const held = (a.walkW ?? 0) > 0.02 ? dt * CADENCE * lerp(1.1, 1.6, upT) * (1 - trav) : 0;
      const du = d / (cycleOf(st.rdRun ?? 0) * lerp(1, 0.55, upT)) + held;
      st.rdU = ((st.rdU ?? 0) + du) % 1;
      st.wwDu = (st.wwDu ?? 0) + du;
      const v = st.rdV ?? 0;
      st.rdRun ??= 0;
      // (its pace, told to the walk checks: tests/walk-pace.test.js)
      a.gait = { run: st.rdRun, v, walkSpeed, k: 1, cadence: v / cycleOf(st.rdRun) };
      // Standing about: breathing, slow weary blinks, each ear flicking on its own beat, the eyes wandering ahead and
      // back, and every few seconds one of its own acts (ACTS). Walking: its head held steady on purpose (a lookout's),
      // a glance up at the sky now and then and a look back, blinking, the ears flicking.
      const uo = ((m.uid ?? 0) % 13) * 3.7;
      const breath = Math.sin(t * 2.6);
      const drift = Math.sin(t * 0.7) * 2 + Math.sin(t * 1.27 + 1) * 1.2;
      const rest = {
        x: 0, lift: breath * 0.12, hop: 0, pitch: -1, crouch: 0, curl: 0.05 + breath * 0.02, sit: 0, ball: 0, free: 0, flop: 0,
        head: drift, reach: 0, jaw: 0, nose: 0, cheeks: 0, ears: 0.15 + Math.sin(t * 0.9) * 0.05,
        hold: 0, wash: 0, throwArm: 0, tailUp: 0, swish: 0, tip: 0, dig: 0,
      };
      // (still: standing about, nothing going on last frame)
      const still = !m.pose && m.hp > 0 && (a.walkW ?? 0) < 0.5 && !st.rdActive;
      if (!still) st.wwStill = undefined;
      else if (st.wwStill === undefined) Object.assign(st, { wwStill: t, wwActN: (st.wwActN ?? m.uid ?? 0) + 1 });
      const act = still ? actAt(t - st.wwStill, st.wwActN) : null;
      const idle = act ? poseAt(act, act.at, 0, rest) : rest;
      // (sniffing: the nose twitching)
      idle.nose *= 0.55 + 0.45 * Math.sin(t * 31);
      const upG = hold((t + uo) % 5.8, 0, 0.2, 0.75, 1);
      const backG = hold((t + uo + 2.9) % 8.3, 0, 0.05, 0.5, 0.55);
      a.rdFlick = 0;
      a.rdLook = 0;
      const walk = { ...rest, lift: 0, pitch: 0, curl: 0, head: -7 * upG + Math.sin(t * 0.9), ears: 0.1 + 0.35 * upG, nose: upG * 0.6 * (0.55 + 0.45 * Math.sin(t * 31)) };
      const [mv, mt, anticW] = moveNow(m, a, st);
      const base = {};
      for (const c of CH) base[c] = idle[c] * (1 - a.walkW) + walk[c] * a.walkW;
      base.x /= H;
      base.hop /= H;
      const out = mv ? poseAt(mv, mt, anticW, base) : { ...base };
      if (m.pose === 'sit') Object.assign(out, { sit: 1, hold: 0, pitch: 0, head: drift * 1.5 - 4, ears: 0.5, curl: 0.1 });
      else if (m.pose === 'eat') {
        const nib = 0.5 - 0.5 * Math.cos(t * 17);
        Object.assign(out, { sit: 1, hold: 1, pitch: 0, head: 10 + nib * 2, ears: 0.2, jaw: nib * 0.6, cheeks: 0.35 + nib * 0.25, nose: 0.5 + 0.5 * Math.sin(t * 30), curl: 0.15 });
      } else if (m.pose === 'sleep') Object.assign(out, { ball: 0.85, curl: 2.7 + breath * 0.04, pitch: 4, head: 34, reach: -0.9, ears: -0.7, tailUp: 34, sit: 0, hold: 0, nose: 0 });
      if (m.hp <= 0) Object.assign(out, { ball: 0.5, curl: 1.4, pitch: 10, head: 20, reach: -0.5, ears: -0.8, jaw: 0.2, sit: 0, hold: 0 });
      st.rdActive = Boolean(mv);
      a.rdMove = mv ? { mv, t: mt } : null;
      // Its face: an act's faces; walking, eyes up at the sky or back; standing about or sat up on watch, the eyes
      // wandering ahead and back; asleep, shut. Blinking every few seconds (lids down, shut, up: each its own picture).
      const wk = a.walkW ?? 0;
      let face = 'calm';
      if (!mv) {
        if (m.pose === 'sleep' || m.hp <= 0) face = 'blink';
        else if (wk >= 0.5) face = upG > 0.3 ? 'up' : backG > 0.5 ? 'lookB' : 'calm';
        else if (act) face = faceAt(act.faces, act.at);
        else {
          const g = (t + uo * 0.7) % (m.pose === 'sit' ? 5.2 : 6.3);
          face = g > 3.2 && g < 3.9 ? 'lookF' : g > 5 && g < 5.5 ? 'lookB' : g < 1.6 && m.pose === 'sit' ? 'lookF' : 'calm';
        }
      } else face = m.hp <= 0 ? 'blink' : mv.faces ? faceAt(mv.faces, mt) : 'calm';
      const bt = Math.min((t + uo * 0.37) % 4.3, (t + 1.9 + uo) % 7.1);
      const blink = bt < 0.035 ? 'lid' : bt < 0.11 ? 'blink' : bt < 0.16 ? 'lid' : null;
      if (blink && (face === 'calm' || face === 'lookF' || face === 'lookB')) face = blink;
      // Turning round: a blink as it sets off, a look at us facing us, then its eyes ahead of it the new way; its
      // ears flick out as its drawing changes sides, its tail swishes round.
      const tfNow = clamp(a.turnF ?? 0, 0, 1);
      if (tfNow > 1e-3 && !st.wwTurnOn) Object.assign(st, { wwTurnOn: true, wwTurnT0: a.t });
      const tu = st.wwTurnOn ? a.t - st.wwTurnT0 : 99;
      if (st.wwTurnOn && tu > 0.3 && tfNow <= 1e-3) st.wwTurnOn = false;
      if (tu < 0.9 && !mv && m.hp > 0) face = tu < 0.04 ? 'lid' : tu < 0.12 ? 'blink' : tu < 0.17 ? 'lid' : tu < 0.5 ? 'calm' : 'lookF';
      a.wwFace = face;
      const turnEar = hold(tu, 0.36, 0.42, 0.48, 0.64) * 26;
      a.wwEarN = hold((t + uo * 0.3) % 3.3, 0, 0.05, 0.1, 0.24) * 30 + turnEar;
      a.wwEarF = hold((t + 1.4 + uo * 0.5) % 4.6, 0, 0.05, 0.1, 0.24) * 30 + turnEar;
      // (the breath of air on its pinwheel)
      // (and its huff, whirling it hard)
      a.wwGust = mv?.pw ? hold(mt, mv.pw[0], mv.pw[0] + 0.04, mv.pw[1] - 0.12, mv.pw[1]) : act?.gust != null && wk < 0.5 && !mv ? hold(act.at, act.gust, act.gust + 0.05, act.gust + 0.15, act.gust + 0.3) : 0;
      a.wwGustK = mv?.pw ? 20 : 7;
      // (whole turns: followed closely, the short way round if a move is cut off mid-turn)
      const spinGoal = mv ? spinAt(mv, mt) * TAU : 0;
      st.rdSpinA = (st.rdSpinA ?? spinGoal) + wrapPi(spinGoal - (st.rdSpinA ?? spinGoal)) * Math.min(1, dt * 30);
      a.rdSpin = st.rdSpinA / TAU;
      const res = {};
      out.swish = (out.swish ?? 0) + hold(tu, 0.1, 0.3, 0.45, 0.75) * 0.12;
      for (const c of CH) res[c] = out[c] ?? 0;
      res.x = out.x * H;
      res.hop = out.hop * H;
      return res;
    },
    under: (ctx, m, a, S) => {
      const sk = skeleton(S, a);
      // (a nut in its paws: eating, or held ready to throw until it lets go)
      const mv = a.rdMove?.mv;
      const t = a.rdMove?.t ?? 0;
      const pa = sk.legs.foreN.P;
      const pf = sk.legs.foreF.P;
      if (m.pose === 'eat' && !mv) sk.nutAt = add(lerp2(pa, pf, 0.5), [sc(1), -sc(1.4)]);
      else if (mv?.nut !== undefined && t < mv.nut) {
        sk.nutAt = add(pa, [sc(0.6), -sc(1.6)]);
        sk.nutSpin = 0;
        a.mo.rig.rdRelease = sk.nutAt;
      }
      a.rdRelease = a.mo.rig.rdRelease;
      a.bk = sk;
    },
    parts,
    fx: (ctx, m, a) => drawFx(ctx, m, a),
  });
  const still = () => ({ w: RW, h: RH, res: 3, shapes: [E(RW / 2, RH - hb - sc(4), bodyLen * 0.5, sc(7), C.base), E(RW / 2 + sc(9), RH - hb - sc(12), sc(P.head.skull[0]), sc(P.head.skull[1]), C.base)] });
  return { rig, still, stride: strideB, speed: walkSpeed, H, w: Math.round(bodyLen * 1.4), h: Math.round(H * 1.1), moves: P.moves };
}

export const RODENT_ARTS = {};
export const RODENT_DEFS = {};
for (const kind of RODENT_KINDS) {
  const r = rodentRig(kind);
  RODENT_ARTS[`blank_${kind}`] = { pad: 10, walk: 8, idle: 8, attack: 5, stride: r.stride, atkMs: [110, 180, 340, 240], draw: r.still, rig: r.rig };
  RODENT_DEFS[kind] = { id: `blank_${kind}`, name: `Blank ${kind}`, art: `blank_${kind}`, w: r.w, h: r.h, speed: r.speed, hp: 100, fight: { windup: 0.5 }, bodyH: r.H, beast: true, moves: r.moves };
}
