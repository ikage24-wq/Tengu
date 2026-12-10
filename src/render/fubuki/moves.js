// Lady Fubuki's moves (2026-12-10): her fight's casts (world/fubuki.js, "Summer Is Members Only") and her two close
// swipes, each acted out by her own rig: held through its cast, wound up in its last half second, let fly as it lands.
// Everything she does is hers (the player: every move its own, heavily animated): bored, bossy, sassy, never hurried.
//
// Keys are [t, pose, flag] (render/mobs/movekit.js: smooth curves through every key; 'h' holds there, 'o' arrives with
// an overshoot and settles). Her arms are written by their jobs, not their sides, as her idle's are (render/fubuki/
// index.js): S her staff arm, H her other arm (on her hip at rest), each in her far arm's angles (sS, eS, wS, shrS;
// sH, eH, wH, shrH), turned for whichever is her near arm. Beats change what she shows: her face, her hands' shapes
// ({ S, H }), her staff ({ free, carry, tilt }).
import { fluid, track, beatAt, sm, attackClock } from '../mobs/movekit.js';

const ROLE = { sS: ['sh', 'S'], eS: ['el', 'S'], wS: ['hw', 'S'], shrS: ['shrug', 'S'], sH: ['sh', 'H'], eH: ['el', 'H'], wH: ['hw', 'H'], shrH: ['shrug', 'H'] };
const SIGNED = new Set(['sh', 'el', 'hw']);
// (a pose by jobs into the rig's channels, her staff hand being T)
function chanPose(p, T) {
  const o = {};
  for (const [k, v] of Object.entries(p)) {
    const r = ROLE[k];
    if (!r) {
      o[k] = v;
      continue;
    }
    const X = r[1] === 'S' ? T : T === 'F' ? 'N' : 'F';
    o[r[0] + X] = SIGNED.has(r[0]) && X === 'N' ? -v : v;
  }
  return o;
}
const cache = new Map();
// (a list of keys turned into the rig's channels for staff hand T, once)
function keysFor(keys, T) {
  let c = cache.get(keys);
  if (!c) cache.set(keys, (c = {}));
  return (c[T] ??= fluid(keys.map(([t, p, f]) => [t, chanPose(p, T), f])));
}
function poseFor(p, T) {
  let c = cache.get(p);
  if (!c) cache.set(p, (c = {}));
  return (c[T] ??= chanPose(p, T));
}
const mixIn = (out, k, v, w) => (out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w);
function layer(out, keys, T, w) {
  const P = track(keys, T, out);
  for (const [k, v] of Object.entries(P)) mixIn(out, k, v, w);
}

// ---------- her casts ----------
// Her rest, by jobs: her staff hand low at her side, her other fist on her hip.
const REST_S = { sS: 12, eS: 18, wS: -8 };
const HIP_H = { sH: 36, eH: -92, wH: -24, shrH: 2.5 };
// (a run of quick alternating keys: n beats from t, dt apart, a and b in turn)
const alt = (t, n, dt, a, b) => Array.from({ length: n }, (_, i) => [t + i * dt, i % 2 ? b : a]);

export const CASTS = {
  // Not on the List: she lets go of her staff to look her nails over, a little puff on them; takes it back; looks you
  // up and down, slowly; taps her foot, three times; one thump of the staff, chin up. "Name? ...No."
  entrance: {
    hold: [
      [0, {}],
      [0.35, { sS: 26, eS: 118, wS: -12, head: 3, chest: 1.2 }, 'o'],
      [0.75, { wS: -20, head: 4 }],
      [1.05, { wS: -8, head: 2 }],
      [1.3, { ...REST_S, head: 0, chest: 0 }, 'o'],
      [1.6, { head: 7, neckR: 3 }],
      [2.0, { head: -7, neckR: -2 }],
      [2.25, { head: -4 }, 'h'],
      ...alt(2.4, 6, 0.12, { toeN: -16, fyN: 0.025, head: -3 }, { toeN: 0, fyN: 0, head: -4 }),
      [3.12, { eS: 40, sS: 22, head: -5 }],
      [3.28, { ...REST_S, head: -7, lift: 0.004 }, 'o'],
      [3.6, { head: -6 }],
    ],
    beats: [
      [0, { face: 'unimpressed', hands: { S: 'admire', H: 'hip' }, staff: { free: 1 } }],
      [0.75, { hands: { S: 'nailsLook', H: 'hip' } }],
      [0.95, { face: 'puff' }],
      [1.25, { face: 'unimpressed', hands: { S: 'grip', H: 'hip' }, staff: { free: 0 } }],
      [2.35, { face: 'tsk' }],
      [3.1, { face: 'boss', staff: { carry: 1 } }],
      [3.26, { staff: { carry: 0 } }],
    ],
    wind: {},
    release: [[0, {}], [0.6, {}]],
    relBeats: [[0, { face: 'boss' }]],
    relDur: 0.6,
    fx: (T, fx, rel) => {
      if (!rel && T > 0.95 && T < 1.5) fx.push({ k: 'puff', T: T - 0.95 });
      if (!rel && T > 3.28 && T < 4) fx.push({ k: 'thump', T: T - 3.28 });
    },
  },
  // Hmph!: her chin drawn in, her shoulders hitched, a long sour look; then her head tossed back and away, her hair
  // flinging a fan of frost out behind her; she settles, chin up, very pleased with herself.
  hmph: {
    hold: [
      [0, {}],
      [0.35, { head: 6, neckR: 3, shrS: 2, shrH: 4.5, chest: 1.5 }, 'o'],
      ...alt(0.7, 6, 0.22, { head: 7, neckR: 4 }, { head: 5.5, neckR: 2 }),
    ],
    loop: [0.7, 2.0],
    beats: [[0, { face: 'tsk', hands: { S: 'grip', H: 'hip' } }], [0.4, { face: 'cross' }]],
    wind: { head: 9, neckR: 7, shrS: 3, shrH: 5.5, chest: 2.5, tilt: 1 },
    release: [
      [0, { head: 9, neckR: 7, shrS: 3, shrH: 5.5, chest: 2.5, tilt: 1 }],
      [0.1, { head: -16, neckR: -11, shrS: 5, shrH: 7, chest: -2, lift: 0.007, tilt: -1 }, 'o'],
      [0.45, { head: -10, neckR: -6, shrS: 2, shrH: 3.5, chest: -1, lift: 0.002 }],
      [0.9, { head: -7, neckR: -2 }, 'h'],
      [1.4, {}],
    ],
    relBeats: [[0, { face: 'scoff' }], [0.9, { face: 'boss' }]],
    relDur: 1.4,
    fx: (T, fx, rel) => {
      if (rel && T < 0.9) fx.push({ k: 'hairFrost', T });
    },
  },
  // Sceptre Tap: the staff lifted high in front of her, its sun catching the light; held up a beat, her chin up; then
  // brought down on the ground in front of her with one heavy, bored thump.
  tap: {
    hold: [
      [0, {}],
      [0.4, { sS: 66, eS: 58, wS: -6, chest: -1, head: -3 }, 'o'],
      [0.9, { sS: 78, eS: 70, head: -5 }],
      [1.3, { sS: 82, eS: 74, head: -6 }, 'h'],
    ],
    beats: [[0, { face: 'unimpressed', hands: { S: 'grip', H: 'hip' }, staff: { carry: 1, tilt: 0.05 } }], [0.9, { face: 'boss' }]],
    wind: { sS: 108, eS: 62, wS: -2, head: -8, chest: -2, tilt: -1 },
    release: [
      [0, { sS: 108, eS: 62, wS: -2, head: -8, chest: -2, tilt: -1 }],
      [0.08, { sS: 52, eS: 8, wS: 8, head: 2, chest: 2, tilt: 2, x: 0.01 }, 'o'],
      [0.4, { sS: 50, eS: 10, head: 0 }, 'h'],
      [0.9, { x: 0 }],
      [1.2, {}],
    ],
    relBeats: [[0, { face: 'cross', hands: { S: 'grip', H: 'hip' }, staff: { carry: 1, tilt: 0.25 } }], [0.5, { face: 'boss' }], [0.9, { staff: { carry: 0, tilt: 0 } }]],
    relDur: 1.2,
    fx: (T, fx, rel) => {
      if (rel && T > 0.06 && T < 0.8) fx.push({ k: 'thump', T: T - 0.06, fwd: true });
    },
  },
  // Door's Open, Darling: her free hand up beside her head, fingers set to snap, her eyes slid toward the far door;
  // SNAP; the door bangs open behind her and the blizzard blows in; she doesn't even turn round, her hand back on her
  // hip, her hair and coat streaming, very pleased.
  door: {
    hold: [
      [0, {}],
      [0.35, { sH: 126, eH: 30, wH: 8, shrH: 3, neckR: 6, head: -2 }, 'o'],
      [0.9, { sH: 132, eH: 26, wH: 12, neckR: 8 }, 'h'],
    ],
    beats: [[0, { face: 'boss', hands: { S: 'grip', H: 'snap' } }], [0.5, { face: 'unimpressed' }]],
    wind: { sH: 138, eH: 22, wH: 18, neckR: 9 },
    release: [
      [0, { sH: 138, eH: 22, wH: 18, neckR: 9 }],
      [0.06, { sH: 124, eH: 34, wH: -14, neckR: 4 }, 'o'],
      [0.5, { sH: 110, eH: 30, wH: -6 }],
      [0.9, { ...HIP_H, neckR: -3, head: -6 }, 'o'],
      [2.0, { head: -5 }],
      [2.4, {}],
    ],
    relBeats: [[0, { face: 'scoff', hands: { S: 'grip', H: 'snapped' } }], [0.7, { face: 'boss', hands: { S: 'grip', H: 'hip' } }]],
    relDur: 2.4,
    fx: (T, fx, rel) => {
      if (rel && T < 0.5) fx.push({ k: 'snap', T });
      if (rel && T > 0.1 && T < 2.4) fx.push({ k: 'gust', T: T - 0.1 });
    },
  },
  // Sunbeam: her staff raised straight up over her head, its sun swelling bright, her face lit gold from below; then
  // lowered to aim it at the floor and swept slowly from behind her to far in front, the beam following it.
  sunbeam: {
    hold: [
      [0, {}],
      [0.45, { sS: 124, eS: 22, wS: 0, chest: -2, head: -6, tilt: -1 }, 'o'],
      [1.2, { sS: 132, eS: 18, head: -8 }],
      [1.7, { sS: 134, eS: 16, head: -8 }, 'h'],
    ],
    beats: [[0, { face: 'boss', hands: { S: 'grip', H: 'hip' }, staff: { carry: 1 } }], [0.8, { face: 'unimpressed' }]],
    wind: { sS: 142, eS: 10, head: -10, chest: -3 },
    release: [
      [0, { sS: 142, eS: 10, head: -10, chest: -3 }],
      [0.25, { sS: 100, eS: -10, wS: 4, head: 2, chest: 1, turnC: -0.2 }, 'o'],
      [1.4, { sS: 94, eS: -6, head: 4, turnC: 0.05 }],
      [2.5, { sS: 88, eS: -2, head: 5, turnC: 0.25 }, 'h'],
      [3.0, {}],
    ],
    relBeats: [[0, { face: 'cross', staff: { carry: 1, tilt: -0.5 } }], [1.4, { staff: { carry: 1, tilt: 0.3 } }], [2.5, { face: 'boss', staff: { carry: 1, tilt: 1 } }], [2.75, { staff: { carry: 0, tilt: 0 } }]],
    relDur: 3,
    fx: (T, fx, rel) => {
      if (!rel && T > 0.45) fx.push({ k: 'sunSwell', T: T - 0.45 });
      if (rel && T < 2.6) fx.push({ k: 'beam', T });
    },
  },
  // Guest List: her free hand held up flat as if reading a list off it (a frosted list unrolling in the air over it),
  // her eyes running down it, a slow shake of her head; the hand raised; and brought down like a stamp: DENIED.
  guest: {
    hold: [
      [0, {}],
      [0.4, { sH: 26, eH: 100, wH: -10, head: 5, neckR: 2 }, 'o'],
      ...alt(0.8, 6, 0.26, { neckR: 5, head: 6 }, { neckR: -1, head: 5 }),
      [2.4, { neckR: 1, head: 4 }, 'h'],
    ],
    beats: [[0, { face: 'unimpressed', hands: { S: 'grip', H: 'flat' } }], [1.6, { face: 'tsk' }]],
    wind: { sH: 40, eH: 150, wH: 10, head: -2, chest: -1.5 },
    release: [
      [0, { sH: 40, eH: 150, wH: 10, head: -2, chest: -1.5 }],
      [0.08, { sH: -72, eH: 40, wH: -10, head: 4, chest: 2, tilt: 1 }, 'o'],
      [0.5, { sH: -70, eH: 42 }, 'h'],
      [1.0, { ...HIP_H, head: -5 }, 'o'],
      [1.4, {}],
    ],
    relBeats: [[0, { face: 'cross' }], [0.55, { face: 'boss', hands: { S: 'grip', H: 'hip' } }]],
    relDur: 1.4,
    fx: (T, fx, rel) => {
      if (!rel && T > 0.4) fx.push({ k: 'list', T: T - 0.4 });
      if (rel && T < 0.7) fx.push({ k: 'list', T: 9, fold: T });
    },
  },
  // Cold Shoulder: she turns her shoulder on you, chin up, eyes shut, her free hand reaching back to take hold of her
  // coat's edge; then sweeps it round in front of her like a matador's cape, the coat flaring out wide.
  shoulder: {
    hold: [
      [0, {}],
      [0.4, { sH: 34, eH: 26, wH: -6, shrH: 4, turnC: -0.35, turnP: -0.15, head: -6, neckR: -9 }, 'o'],
      [1.4, { sH: 40, eH: 22, turnC: -0.42, neckR: -10 }],
      [1.8, { sH: 42, eH: 20 }, 'h'],
    ],
    beats: [[0, { face: 'scoff', hands: { S: 'grip', H: 'grip' } }]],
    wind: { sH: 52, eH: 16, turnC: -0.55, turnP: -0.2, neckR: -12, head: -7 },
    release: [
      [0, { sH: 52, eH: 16, turnC: -0.55, turnP: -0.2, neckR: -12, head: -7 }],
      [0.12, { sH: -84, eH: 12, wH: 6, turnC: 0.45, turnP: 0.2, neckR: 4, head: -4 }, 'o'],
      [0.6, { sH: -76, eH: 18 }, 'h'],
      [1.2, { ...HIP_H, turnC: 0, turnP: 0, neckR: 0, head: -6 }, 'o'],
      [1.6, {}],
    ],
    relBeats: [[0, { face: 'boss', hands: { S: 'grip', H: 'open' } }], [1.1, { hands: { S: 'grip', H: 'hip' } }]],
    relDur: 1.6,
    coat: (T, rel) => (rel ? Math.exp(-T * 2.2) * (T < 0.12 ? T / 0.12 : 1) : -0.5 * sm((T - 0.4) / 0.8)),
    fx: (T, fx, rel) => {
      if (rel && T < 1) fx.push({ k: 'swirl', T });
    },
  },
  // Snow Cone Service: her free hand lifted to the ceiling, a snap; another; "service!", and she inspects her nails
  // while they fall.
  cones: {
    hold: [
      [0, {}],
      [0.3, { sH: 150, eH: 14, wH: 6, head: -9, neckR: 2 }, 'o'],
      [0.62, { wH: 18 }],
      [0.7, { wH: -10 }, 'o'],
      [1.1, { wH: 10 }],
    ],
    beats: [[0, { face: 'boss', hands: { S: 'grip', H: 'snap' } }], [0.66, { hands: { S: 'grip', H: 'snapped' } }], [0.85, { hands: { S: 'grip', H: 'snap' } }]],
    wind: { sH: 154, eH: 12, wH: 18 },
    release: [
      [0, { sH: 154, eH: 12, wH: 18 }],
      [0.06, { wH: -12 }, 'o'],
      [0.5, { sH: 24, eH: 122, wH: -12, head: 3 }, 'o'],
      [1.6, { sH: 26, eH: 120, wH: -18, head: 4 }],
      [2.2, {}],
    ],
    relBeats: [[0, { face: 'scoff', hands: { S: 'grip', H: 'snapped' } }], [0.4, { face: 'unimpressed', hands: { S: 'grip', H: 'admire' } }], [2.0, { hands: { S: 'grip', H: 'hip' } }]],
    relDur: 2.2,
    fx: (T, fx, rel) => {
      if (!rel && T > 0.66 && T < 1.1) fx.push({ k: 'snap', T: T - 0.66, up: true });
      if (rel && T < 0.4) fx.push({ k: 'snap', T, up: true });
    },
  },
  // Season's Over: her staff held up before her, her free hand closing over its sun, the room going dim; then her hand
  // flung away, the sun shut down to a cold glint, frost rolling out over everything; she laughs.
  season: {
    hold: [
      [0, {}],
      [0.5, { sS: 84, eS: 52, wS: -4, sH: 98, eH: 52, wH: 4, head: -2 }, 'o'],
      [1.6, { sH: 104, eH: 50, head: -3 }],
      [2.6, { sH: 106, eH: 48 }, 'h'],
    ],
    beats: [[0, { face: 'boss', hands: { S: 'grip', H: 'relaxed' }, staff: { carry: 1, tilt: 0.1 } }], [0.6, { face: 'unimpressed', hands: { S: 'grip', H: 'grip' } }]],
    wind: { sH: 108, eH: 46, head: -4, chest: -1 },
    release: [
      [0, { sH: 108, eH: 46, head: -4, chest: -1 }],
      [0.1, { sH: 84, eH: 8, wH: -12, head: -12, chest: -3, tilt: -2 }, 'o'],
      ...alt(0.4, 5, 0.16, { head: -10, chest: -2.5, lift: 0.004 }, { head: -8, chest: -1.5, lift: 0 }),
      [1.4, { ...HIP_H, ...REST_S, head: -6, chest: 0, tilt: 0 }, 'o'],
      [2.0, {}],
    ],
    relBeats: [[0, { face: 'shout', hands: { S: 'grip', H: 'fan' }, staff: { carry: 1, tilt: 0.1 } }], [0.35, { face: 'laugh' }], [1.3, { face: 'boss', hands: { S: 'grip', H: 'hip' }, staff: { carry: 0, tilt: 0 } }]],
    relDur: 2,
    fx: (T, fx, rel) => {
      if (!rel) fx.push({ k: 'dim', T });
      if (rel && T < 1.6) fx.push({ k: 'frostBurst', T });
    },
  },
  // Last Warm Spot: the staff lifted and planted hard in the floor in front of her, standing there on its own, its sun
  // the only warmth left; both her fists on her hips, smug; after, she takes it back.
  warm: {
    hold: [
      [0, {}],
      [0.4, { sS: 72, eS: 46, head: -3 }, 'o'],
      [0.7, { sS: 80, eS: 52 }],
      [0.82, { sS: 68, eS: 36, chest: 1 }],
      [0.98, { sS: 50, eS: 14, chest: 2, tilt: 1 }, 'o'],
      [1.3, { sS: 46, eS: 10 }, 'h'],
      [1.7, { sS: HIP_H.sH, eS: HIP_H.eH, wS: HIP_H.wH, shrS: 2.5, chest: -1, head: -7, tilt: 0 }, 'o'],
    ],
    beats: [[0, { face: 'boss', hands: { S: 'grip', H: 'hip' }, staff: { carry: 1 } }], [0.95, { staff: { carry: 0 } }], [1.36, { staff: { free: 1 } }], [1.5, { face: 'scoff', hands: { S: 'hip', H: 'hip' }, staff: { free: 1 } }]],
    wind: { head: -8, chest: -1.5 },
    release: [
      [0, { sS: 36, eS: -92, wS: -24, shrS: 2.5, head: -8, chest: -1.5 }],
      [1.2, { sS: 36, eS: -92, wS: -24, head: -6 }, 'h'],
      [1.6, { ...REST_S, head: -4 }, 'o'],
      [2.0, {}],
    ],
    relBeats: [[0, { face: 'laugh', hands: { S: 'hip', H: 'hip' }, staff: { free: 1 } }], [0.7, { face: 'boss' }], [1.5, { hands: { S: 'grip', H: 'hip' }, staff: { free: 0 } }]],
    relDur: 2,
    fx: (T, fx, rel) => {
      if (!rel && T > 0.9 && T < 1.7) fx.push({ k: 'thump', T: T - 0.9, fwd: true });
      if ((!rel && T > 0.9) || (rel && T < 1.5)) fx.push({ k: 'warmSun', T: rel ? 9 : T - 0.9 });
    },
  },
  // Hmph! Hmph!: the first toss away, as in Hmph!; a beat; then her head whipped round and tossed the other way.
  hmph2: {
    hold: [
      [0, {}],
      [0.35, { head: 6, neckR: 3, shrS: 2, shrH: 4.5, chest: 1.5 }, 'o'],
      ...alt(0.7, 6, 0.22, { head: 7, neckR: 4 }, { head: 5.5, neckR: 2 }),
    ],
    loop: [0.7, 2.0],
    beats: [[0, { face: 'tsk', hands: { S: 'grip', H: 'hip' } }], [0.4, { face: 'cross' }]],
    wind: { head: 9, neckR: 7, shrS: 3, shrH: 5.5, chest: 2.5, tilt: 1 },
    release: [
      [0, { head: 9, neckR: 7, shrS: 3, shrH: 5.5, chest: 2.5, tilt: 1 }],
      [0.1, { head: -16, neckR: -11, shrS: 5, shrH: 7, chest: -2, lift: 0.007, tilt: -1 }, 'o'],
      [0.5, { head: -10, neckR: -6, shrS: 2, shrH: 3.5, chest: -1, lift: 0.002 }],
      [0.8, { head: 6, neckR: 9, chest: 1.5, shrS: 3, shrH: 4 }, 'o'],
      [1.0, { head: 7, neckR: 10 }, 'h'],
      [1.1, { head: -16, neckR: 12, shrS: 5, shrH: 7, lift: 0.007, chest: -2 }, 'o'],
      [1.5, { head: -9, neckR: 5, lift: 0.002 }],
      [2.2, {}],
    ],
    relBeats: [[0, { face: 'scoff' }], [0.75, { face: 'cross' }], [1.1, { face: 'scoff' }], [1.8, { face: 'boss' }]],
    relDur: 2.2,
    fx: (T, fx, rel) => {
      if (rel && T < 0.9) fx.push({ k: 'hairFrost', T });
      if (rel && T > 1.1 && T < 2.0) fx.push({ k: 'hairFrost', T: T - 1.1, fwd: true });
    },
  },
};

// ---------- her close swipes ----------
// Times from the strike (0); negative: the wind-up.
export const ATTACKS = {
  // A bored thump of her staff's foot on whoever's in front of her: lifted, and down.
  sceptreTap: {
    antic: 0.45,
    keys: [
      [-0.45, {}],
      [-0.24, { sS: 62, eS: 56, head: -3 }, 'o'],
      [-0.06, { sS: 52, eS: 34, wS: 2, head: -1 }],
      [0.09, { sS: 40, eS: 8, wS: 6, head: 1, chest: 1.5, tilt: 1 }],
      [0.35, { sS: 38, eS: 10 }, 'h'],
      [0.8, {}],
    ],
    beats: [[-0.45, { face: 'unimpressed', hands: { S: 'grip', H: 'hip' }, staff: { carry: 1, tilt: 0.1 } }], [0, { face: 'boss', staff: { carry: 1, tilt: 0.25 } }], [0.5, { staff: { carry: 0, tilt: 0 } }]],
    fx: (T, fx) => {
      if (T > 0 && T < 0.6) fx.push({ k: 'thump', T, fwd: true, small: true });
    },
  },
  // A flick of her nails: her fist lifted off her hip and cocked back, then flicked forward across her in a backhand,
  // her fingers flicked open at you, a spray of frost glitter off them; she doesn't even look.
  nailFlick: {
    antic: 0.4,
    keys: [
      [-0.4, {}],
      [-0.24, { sH: 26, eH: -54, wH: -22, neckR: -4, head: -3 }],
      [-0.04, { sH: -28, eH: -4, wH: -4, neckR: -5, head: -4 }],
      [0.12, { sH: -80, eH: 26, wH: 10, neckR: -6, head: -5 }],
      [0.42, { sH: -78, eH: 28 }, 'h'],
      [0.75, {}],
    ],
    beats: [[-0.4, { face: 'unimpressed', hands: { S: 'grip', H: 'nailsLook' } }], [0, { face: 'scoff', hands: { S: 'grip', H: 'fan' } }], [0.6, { face: 'boss', hands: { S: 'grip', H: 'hip' } }]],
    fx: (T, fx) => {
      if (T > 0 && T < 0.5) fx.push({ k: 'glitter', T });
    },
  },
};
export const POOL = ['sceptreTap', 'nailFlick'];

// Her act this frame on top of her stance, if a cast or a swipe is on: returns { face, hands, staff, fx, coat, w } or
// null. m.castTest ('<id>@<t>', or '<id>@rel:<t>' into a cast's release) shows one, for the studio's sheets.
export function fubukiMoves(m, a, out, T) {
  const S = (a.mo.fbM ??= {});
  const now = a.now ?? 0;
  if (typeof m.castTest === 'string') {
    // ('<id>' alone: played through on its own clock from when it was asked for, as the held-props check plays them)
    const [id, at] = m.castTest.split('@');
    if (S.test !== m.castTest) (S.test = m.castTest), (S.tf = 0);
    // (eased in over a sheet's first frames, so her staff's springs and resting length settle from her stance first)
    S.tf = (S.tf ?? 0) + Math.max(0, Math.min(0.05, a.dt ?? 0));
    if (at == null) {
      if (ATTACKS[id]) return swipe(ATTACKS[id], S.tf - ATTACKS[id].antic, out, T, 1);
      if (CASTS[id]) return run(CASTS[id], S.tf, false, 0, out, T, 1);
      return null;
    }
    const ramp = sm(S.tf / 0.4);
    if (ATTACKS[id]) return swipe(ATTACKS[id], Number(at) || 0, out, T, ramp);
    if (!CASTS[id]) return null;
    const rel = at.startsWith('rel:');
    return run(CASTS[id], Number(rel ? at.slice(4) : at) || 0, rel, 0, out, T, ramp);
  }
  const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
  const got = act(m, a, out, T, S, now);
  if (got) {
    S.fade = 1;
    return got;
  }
  // (one cut short, a cast ended with no release or a swipe broken off: let go of over half a second from where
  // it was, her staff and hands easing back, never snapping)
  S.fade = Math.max(0, (S.fade ?? 0) - dt / 0.5);
  if (S.fade > 0 && S.held) return S.held(sm(S.fade), out, T);
  S.held = null;
  return null;
}
function act(m, a, out, T, S, now) {
  // (a cast: held, wound up over its last half second; then released)
  if (m.cast && CASTS[m.castPose]) {
    S.last = m.castPose;
    S.relAt = null;
    const C = CASTS[m.castPose];
    const t = now - m.cast.t0;
    const ww = m.windup > 0 ? sm(1 - m.windup / 0.5) : 0;
    S.held = (f, o, X) => run(C, t, false, ww, o, X, f);
    return run(C, t, false, ww, out, T, 1);
  }
  if (S.last && (m.attackAt ?? -9) > now - (CASTS[S.last].relDur ?? 2)) {
    S.relAt = m.attackAt;
    S.held = null;
    return run(CASTS[S.last], now - m.attackAt, true, 0, out, T, 1);
  }
  S.last = null;
  // (her close swipes, on the game's own wind-up and strike; never the tail of a cast's release)
  if (S.relAt != null && m.attackAt === S.relAt) return null;
  // (m.atkTest: a check asking for one of them)
  const k = attackClock((S.atk ??= {}), a, m.atkTest ? { ...m, move: m.atkTest } : m, ATTACKS, POOL, { lead: 0.16 });
  if (!k) return null;
  S.held = (f, o, X) => swipe(k.A, k.T, o, X, f, k.keys, k.beats);
  return swipe(k.A, k.T, out, T, 1, k.keys, k.beats);
}
// (a swipe at Tt from its strike: eased in through its wind-up and out at its end)
function swipe(A, Tt, out, T, ramp, keys = A.keys, beats = A.beats) {
  const end = keys[keys.length - 1][0];
  const w = ramp * sm((Tt - keys[0][0]) / 0.12) * (1 - sm((Tt - (end - 0.25)) / 0.25));
  layer(out, keysFor(keys, T), Tt, w);
  const got = { face: null, hands: null, staff: null, fx: [], ...beatAt(beats, Tt) };
  A.fx?.(Tt, got.fx);
  got.coat = 0;
  got.w = w;
  return got;
}
// (a cast t into its hold, wound up by windW, or t into its release; eased in over its first fifth of a second from
// her stance, and out over the end of its release)
function run(C, t, rel, windW, out, T, ramp) {
  const w = ramp * (rel ? 1 - sm((t - ((C.relDur ?? 2) - 0.35)) / 0.35) : sm(t / 0.2));
  const got = { face: null, hands: null, staff: null, fx: [] };
  if (!rel) {
    let Tt = t;
    if (C.loop && Tt > C.loop[1]) Tt = C.loop[0] + ((Tt - C.loop[0]) % (C.loop[1] - C.loop[0]));
    layer(out, keysFor(C.hold, T), Tt, w);
    if (windW > 0) for (const [k, v] of Object.entries(poseFor(C.wind, T))) mixIn(out, k, v, windW * w);
    Object.assign(got, beatAt(C.beats ?? [], Tt));
    C.fx?.(t, got.fx, false);
  } else {
    layer(out, keysFor(C.release, T), t, w);
    Object.assign(got, beatAt(C.relBeats ?? [], t));
    C.fx?.(t, got.fx, true);
  }
  // (her coat thrown by a move: + swung forward)
  got.coat = (C.coat?.(t, rel) ?? 0) * w;
  got.w = w;
  return got;
}
