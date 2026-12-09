// The Yeti Cub's moves and acts (2026-12-09). Everything it does is its own, made for a fluffy little yeti dressed for
// a summer it's locked out of (the player: unique moves, heavily animated, many frames; clothes never stiff): its idle
// pieces (squishing its face on the summer room's glass, blowing up a water wing, hitching its slipping swim ring
// back up, catching a snowflake on its tongue, trying its goggles on and "swimming"), its waddle, its three attacks
// (Snowball Lob, Belly Flop, Floatie Bounce), its two flinches and its fall. None of the base's shared moves play
// (the rig is `solo`).
//
// Each is a track of key poses run through smoothly (lamiakit's tracks: the motion flows through a key unless it's a
// held one, 'h'), many keys a second, with overshoots and settles written in, on top of the rig's springs, and beats
// that change its face, paws and snowball. Its gear is thrown about on purpose by the keys as well as by the
// painter's springs: '_sq' squashes (+) or stretches (-) the whole cub about its feet, '_ry' drops the swim ring
// down its tummy (+) or lifts it, '_rr' tips it, '_dk' nods the duck, '_gd' pulls the goggles down, '_pN'/'_pF'
// puff a water wing, '_bs' the snowball's size. They reach the painter as a.yeti.
//
// Its channels: arms in degrees (sh 0 down, negative forward and up; el negative bends the paw forward and up),
// tilt, waist, chest and head in degrees, x, lift and hop in body heights, fx/fy its feet in leg lengths.
import { clamp } from '../bossart/kit.js';
import { TAU, sm, hash, track, beatAt, shake, curve, spring, speedOf } from '../lamiakit/anim.js';
// (which way a + tilt leans it: 1 forward)
const LEAN = 1;

export const MOVES = {};
// (its attacks' names, for its data's `moves`: none is a base move, so the base plays nothing of its own)
export const POOL = ['snowballLob', 'bellyFlop', 'floatieBounce'];

// ---------- idle pieces ----------
// (both paws up flat in front of its face, on the glass; the far one a touch higher)
const GLASS = { shN: -112, elN: -26, hwN: -20, shF: -124, elF: -20, hwF: -20 };
// (the near arm swung up so its water wing's valve is at its mouth)
const VALVE = { shN: -128, elN: -100, hwN: -10 };
// (both paws down on the ring's front, gripping it)
const RINGGRIP = { shN: -8, elN: -34, shF: -14, elF: -30 };
// (both paws up at its forehead, on the goggles)
const GOGS = { shN: -150, elN: -70, shF: -158, elF: -66 };
const PIECES = {
  // "Let Me In": spots the summer room through the glass, waddles up, presses its paws and then its whole face flat on
  // it, breathes a fog on it three times, squeaks down it, peels off with a boing, a big sigh, a shrug.
  glass: {
    dur: 5.4,
    keys: [
      [0, {}],
      [0.3, { head: -6, tilt: -2, lift: 0.01 }],
      // spots it: up on its toes, ears up
      [0.45, { head: -12, tilt: -4, lift: 0.04, shN: 10, shF: 14, _sq: -0.06 }],
      [0.6, { head: -10, tilt: -3, lift: 0.03, _sq: -0.03 }],
      // up to it, paws first
      [0.85, { tilt: 6, x: 0.03, head: -4, shN: -60, elN: -40, shF: -70, elF: -40 }],
      [1.05, { tilt: 10, x: 0.05, head: -2, ...GLASS, _sq: 0.02 }],
      [1.15, { tilt: 12, x: 0.06, head: 0, ...GLASS }],
      // squish: its face flat on the glass, its body squashing up behind it
      [1.3, { tilt: 16, x: 0.075, head: 6, ...GLASS, shN: -106, shF: -118, _sq: 0.1, _ry: 1, _hs: 1.15 }],
      [1.42, { tilt: 15, x: 0.072, head: 5, _sq: 0.07, _hs: 1 }, 'h'],
      // three foggy breaths (its chest heaving)
      [1.6, { chest: 3, _sq: 0.09 }],
      [1.8, { chest: -2, _sq: 0.06 }],
      [2.0, { chest: 3, _sq: 0.09 }],
      [2.2, { chest: -2, _sq: 0.06 }],
      [2.4, { chest: 3, _sq: 0.09 }],
      [2.6, { chest: -1, _sq: 0.07 }],
      // squeaking down the glass: paws and face slide, body sinking
      [3.0, { tilt: 14, x: 0.07, head: 4, lift: -0.03, shN: -94, elN: -34, shF: -104, elF: -30, _sq: 0.08, _ry: 2 }],
      [3.35, { tilt: 12, x: 0.065, head: 3, lift: -0.06, shN: -80, elN: -40, shF: -88, elF: -36, _sq: 0.1, _ry: 3, _hs: 1 }],
      // peels off with a boing, ring jumping, its face popping back round
      [3.5, { tilt: -6, x: 0.02, head: -8, lift: 0.02, shN: -30, elN: -20, shF: -24, elF: -20, _sq: -0.12, _ry: -3, _dk: 0.4, _hs: -0.25 }],
      [3.6, { _hs: 0.1 }],
      [3.7, { _hs: 0 }],
      [3.65, { tilt: -2, x: 0.01, head: -3, lift: 0, shN: -10, elN: -10, shF: -6, _sq: 0.06, _ry: 0, _dk: -0.2 }],
      [3.8, { tilt: 1, x: 0, head: 1, _sq: -0.02 }],
      // a big sigh: shoulders up, then all the way down
      [4.1, { head: -6, chest: -4, shrugN: 6, shrugF: 6, lift: 0.015, _sq: -0.04 }],
      [4.5, { head: 8, chest: 4, shrugN: -4, shrugF: -4, lift: -0.02, tilt: 4, _sq: 0.06, _ry: 1 }],
      // a shrug, paws out
      [4.75, { head: 2, shN: -40, elN: -60, shF: -30, elF: -60, hwN: -30, hwF: -30, shrugN: 5, shrugF: 5, _sq: 0 }],
      [5.0, { head: 0, shN: -10, elN: -10, shF: -6, elF: -10, shrugN: 0, shrugF: 0, _ry: 0 }],
      [5.4, {}],
    ],
    beats: [[0, { face: 'idle' }], [0.42, { face: 'eep' }], [0.85, { face: 'happy' }], [1.25, { face: 'squish' }], [3.48, { face: 'eep' }], [3.9, { face: 'blink' }], [4.3, { face: 'blink' }], [4.7, { face: 'idle' }]],
    fx: (T, F) => {
      for (const t0 of [1.55, 1.95, 2.35]) if (T > t0 && T < t0 + 1.8) F.push({ k: 'fog', T: T - t0, n: t0 });
      if (T > 2.7 && T < 3.4) F.push({ k: 'squeak', T: T - 2.7 });
      // (its frosty paw and face prints left on the glass after it peels off, fading)
      if (T > 3.36 && T < 5.2) F.push({ k: 'prints', T: T - 3.36 });
    },
  },
  // Water wing top-up: lifts its near arm, puts the valve to its mouth, three big puffs (cheeks puffed, the wing
  // swelling), one puff too many: it goes tight, it flinches, lets a little air out with a pfft, happy.
  puff: {
    dur: 5.2,
    keys: [
      [0, {}],
      [0.3, { head: 4, shN: -30, elN: -30 }],
      [0.6, { head: 10, tilt: 3, ...VALVE, shF: 8 }],
      [0.75, { head: 12, tilt: 4, ...VALVE, shN: -132 }, 'h'],
      // puff 1
      [0.95, { chest: -3, head: 10, _sq: -0.05 }],
      [1.2, { chest: 4, head: 13, _sq: 0.05, _pN: 0.25 }],
      [1.35, { chest: 0, head: 12, _sq: 0 }],
      // puff 2
      [1.55, { chest: -3, head: 10, _sq: -0.05 }],
      [1.8, { chest: 4, head: 13, _sq: 0.05, _pN: 0.5 }],
      [1.95, { chest: 0, head: 12, _sq: 0 }],
      // puff 3: too much
      [2.15, { chest: -4, head: 9, _sq: -0.07 }],
      [2.45, { chest: 5, head: 14, _sq: 0.07, _pN: 0.75 }],
      [2.6, { head: 13, _sq: 0.02 }, 'h'],
      // it squeaks tight: the cub jumps back from it
      [2.75, { head: -10, tilt: -8, lift: 0.03, x: -0.02, shN: -110, elN: -40, shF: 20, elF: -20, _sq: -0.1, _pN: 0.75 }],
      [2.95, { head: -6, tilt: -4, lift: 0, x: -0.01, shN: -100, elN: -50, _sq: 0.05 }],
      // lets a little out (pfft), the wing shrinking back
      [3.3, { head: 8, tilt: 2, ...VALVE, _sq: 0, _pN: 0.75 }],
      [3.7, { head: 10, chest: -2, _pN: 0.25 }],
      [3.85, { head: 9, _pN: 0 }],
      // happy wiggle, a flex of its floatie
      [4.1, { head: -4, tilt: 0, shN: -70, elN: -110, hwN: 20, shF: 0, elF: 0, waist: 3, _sq: -0.04 }],
      [4.3, { head: -2, waist: -3, shN: -74, elN: -120, _sq: 0.03 }],
      [4.5, { head: -4, waist: 3, shN: -70, elN: -110, _sq: -0.03 }],
      [4.8, { head: 0, waist: 0, shN: -20, elN: -20, hwN: 0, _sq: 0 }],
      [5.2, {}],
    ],
    beats: [[0, { face: 'idle' }], [0.7, { face: 'blow' }], [2.72, { face: 'eep' }], [3.25, { face: 'blow' }], [4.0, { face: 'happy' }], [4.8, { face: 'idle' }]],
    fx: (T, F) => {
      if (T > 3.55 && T < 4.3) F.push({ k: 'pfft', T: T - 3.55 });
      if (T > 2.6 && T < 3.1) F.push({ k: 'tight', T: T - 2.6 });
    },
  },
  // The ring slips: it sags down to its hips, the cub looks down, wiggles to stop it, grabs it, hauls it back up with
  // a hop, it pops into place with a bounce; a proud pat on the duck's head (the duck nods and nods).
  ring: {
    dur: 5.0,
    keys: [
      [0, {}],
      [0.4, { _ry: 2 }],
      [0.7, { _ry: 5, _rr: 0.08, head: 6 }],
      // looks down at it
      [0.95, { head: 18, tilt: 4, chest: 4, _ry: 6, _rr: 0.1, _sq: 0.02 }],
      // wiggles: hips side to side
      [1.15, { waist: 6, tilt: 2, x: 0.012, _rr: 0.16, _ry: 6.4 }],
      [1.35, { waist: -6, tilt: 6, x: -0.012, _rr: -0.04, _ry: 7 }],
      [1.55, { waist: 6, tilt: 2, x: 0.012, _rr: 0.16, _ry: 7.4 }],
      [1.75, { waist: -2, tilt: 4, x: 0, _rr: 0.04, _ry: 7.6 }],
      // grabs it, crouching
      [2.0, { head: 14, tilt: 8, lift: -0.04, ...RINGGRIP, _ry: 7.6, _rr: 0.02, _sq: 0.08 }],
      [2.15, { lift: -0.05, _sq: 0.1 }, 'h'],
      // hauls it up with a hop
      [2.35, { head: -8, tilt: -4, lift: 0.06, hop: 0.06, shN: -20, elN: -80, shF: -26, elF: -76, _ry: -1, _rr: 0, _sq: -0.14 }],
      [2.5, { head: -10, tilt: -5, lift: 0.08, hop: 0.08, _ry: -2, _sq: -0.1 }],
      [2.68, { head: 4, tilt: 2, lift: -0.02, hop: 0, shN: -10, elN: -40, shF: -14, elF: -36, _ry: 1.5, _sq: 0.14, _dk: 0.5 }],
      [2.82, { head: 0, lift: 0, _ry: -0.6, _sq: -0.05, _dk: -0.3 }],
      [2.95, { _ry: 0, _sq: 0.02 }],
      // proud: pats the duck three times
      [3.2, { head: 6, shN: -40, elN: -90, hwN: 20, _dk: 0 }],
      [3.35, { shN: -34, elN: -80, _dk: 0.55 }],
      [3.5, { shN: -40, elN: -96, _dk: -0.1 }],
      [3.65, { shN: -34, elN: -80, _dk: 0.55 }],
      [3.8, { shN: -40, elN: -96, _dk: -0.1 }],
      [3.95, { shN: -34, elN: -80, _dk: 0.55 }],
      [4.2, { head: -6, shN: -10, elN: -20, hwN: 0, _dk: 0, _sq: -0.04 }],
      [4.5, { head: -2, _sq: 0.02 }],
      [5.0, {}],
    ],
    beats: [[0, { face: 'idle' }], [0.7, { face: 'eep' }], [1.1, { face: 'focus' }], [2.0, { face: 'squish', paws: { N: 'grip', F: 'grip' } }], [2.4, { face: 'happy' }], [2.95, { paws: {} }], [3.1, { face: 'happy' }], [4.4, { face: 'idle' }]],
    fx: (T, F) => {
      if (T > 2.65 && T < 3.1) F.push({ k: 'boing', T: T - 2.65 });
    },
  },
  // A snowflake drifts down: it looks up, tongue out, steps under it, misses (a little lunge), catches it on the
  // second try, chews, a full-body shiver (brr!), a happy hop.
  flake: {
    dur: 5.6,
    keys: [
      [0, {}],
      [0.4, { head: -14, tilt: -4 }],
      [0.8, { head: -26, tilt: -8, lift: 0.01, shN: 10, shF: 10 }],
      // shuffles under it
      [1.1, { head: -24, tilt: -6, x: 0.02, lift: 0.02, waist: 3 }],
      [1.4, { head: -28, tilt: -9, x: 0.035, lift: 0, waist: -3 }],
      // a lunge: misses
      [1.65, { head: -34, tilt: -12, x: 0.05, lift: 0.05, hop: 0.03, shN: -30, shF: -20, _sq: -0.1 }],
      [1.85, { head: -24, tilt: -4, x: 0.04, lift: 0, hop: 0, _sq: 0.08 }],
      [2.05, { head: -20, tilt: -2, x: 0.035, _sq: 0 }],
      // back a step, the second try
      [2.4, { head: -30, tilt: -10, x: 0.015, lift: 0.02, waist: -3 }],
      [2.7, { head: -32, tilt: -11, x: 0.01, lift: 0.03, _sq: -0.04 }],
      [2.85, { head: -22, tilt: -6, lift: 0, _sq: 0.05 }],
      // chews: a nod a beat
      [3.05, { head: 4, tilt: 0, _sq: 0 }],
      [3.2, { head: 8 }],
      [3.35, { head: 3 }],
      [3.5, { head: 8 }],
      // the shiver: brr (the shake rides on top, cont)
      [3.7, { head: 2, shN: -30, elN: -120, shF: -36, elF: -116, _sq: 0.06 }],
      [4.4, { head: 2, shN: -30, elN: -120, shF: -36, elF: -116, _sq: 0.06 }],
      // a happy hop
      [4.6, { head: -4, lift: -0.02, shN: -10, elN: -20, shF: -14, elF: -20, _sq: 0.1 }],
      [4.8, { head: -10, lift: 0.08, hop: 0.08, shN: -60, shF: -60, _sq: -0.14, _ry: -2 }],
      [5.0, { head: 2, lift: 0, hop: 0, shN: -10, shF: -10, _sq: 0.12, _ry: 1.6 }],
      [5.2, { head: 0, _sq: -0.03, _ry: 0 }],
      [5.6, {}],
    ],
    beats: [[0, { face: 'idle' }], [0.4, { face: 'tongue' }], [1.85, { face: 'eep' }], [2.2, { face: 'tongue' }], [2.85, { face: 'happy' }], [3.6, { face: 'squish' }], [4.5, { face: 'happy' }], [5.2, { face: 'idle' }]],
    fx: (T, F) => {
      if (T < 2.85) F.push({ k: 'flake', T });
    },
    cont: (T, o) => {
      const s = T > 3.7 && T < 4.45 ? Math.sin(T * 60) * (1 - (T - 3.7) / 0.75) : 0;
      o.tilt += s * 3;
      o.head += s * 4;
      o.x += s * 0.008;
    },
  },
  // Goggles on: pulls them down over its eyes with both paws (they snap on), peers about, does a breaststroke in the
  // air, kicks its feet, then pushes them back up (they bounce).
  goggles: {
    dur: 6.0,
    keys: [
      [0, {}],
      [0.35, { head: -6, shN: -80, elN: -90, shF: -84, elF: -90 }],
      [0.6, { head: -8, ...GOGS }],
      [0.7, { head: -6, ...GOGS }, 'h'],
      // down they come
      [0.95, { head: 8, shN: -110, elN: -110, shF: -114, elF: -106, _gd: 0.85 }],
      [1.05, { head: 10, _gd: 1.04, _sq: 0.04 }],
      [1.15, { head: 6, shN: -40, elN: -30, shF: -40, elF: -30, _gd: 1, _sq: 0 }],
      // peers about
      [1.45, { head: -6, tilt: -3, x: 0.01 }],
      [1.75, { head: 4, tilt: 3, x: -0.01 }],
      [2.0, { head: 0, tilt: 0, x: 0 }],
      // breaststroke: paws together forward, sweep out and round, twice; leaning in, feet kicking
      [2.25, { tilt: 14, head: -10, shN: -100, elN: -10, shF: -100, elF: -10, hwN: 0, hwF: 0, fyN: 0.15 }],
      [2.5, { tilt: 16, head: -12, shN: -60, elN: -30, shF: -50, elF: -36, fyN: 0, fyF: 0.15, _sq: -0.03 }],
      [2.75, { tilt: 14, head: -10, shN: -20, elN: -90, shF: -10, elF: -90, fyF: 0, fyN: 0.15, _sq: 0.03 }],
      [3.0, { tilt: 15, head: -11, shN: -100, elN: -10, shF: -100, elF: -10, fyN: 0, fyF: 0.15 }],
      [3.25, { tilt: 16, head: -12, shN: -60, elN: -30, shF: -50, elF: -36, fyF: 0, fyN: 0.15, _sq: -0.03 }],
      [3.5, { tilt: 14, head: -10, shN: -20, elN: -90, shF: -10, elF: -90, fyN: 0, _sq: 0.03 }],
      [3.8, { tilt: 2, head: 0, shN: -10, elN: -20, shF: -10, elF: -20, _sq: 0 }],
      // up they go: they bounce on its forehead
      [4.15, { head: -6, ...GOGS, _gd: 1 }],
      [4.35, { head: -12, ...GOGS, shN: -160, shF: -166, _gd: 0.1 }],
      [4.45, { head: -10, _gd: -0.2, _sq: -0.05 }],
      [4.6, { head: -6, shN: -40, elN: -40, shF: -40, elF: -40, _gd: 0.12, _sq: 0.03 }],
      [4.75, { _gd: -0.05 }],
      [4.9, { _gd: 0, _sq: 0 }],
      [5.3, { head: -4, shN: -10, elN: -10, shF: -10, elF: -10 }],
      [6.0, {}],
    ],
    beats: [[0, { face: 'idle' }], [0.65, { face: 'focus' }], [1.1, { face: 'happy' }], [1.4, { face: 'idle' }], [2.2, { face: 'blow' }], [3.8, { face: 'happy' }], [4.3, { face: 'squish' }], [4.6, { face: 'happy' }], [5.4, { face: 'idle' }]],
    fx: (T, F) => {
      if (T > 2.3 && T < 3.7) F.push({ k: 'bubbles', T: T - 2.3 });
    },
  },
};
const IDLE_ORDER = ['glass', 'ring', 'puff', 'flake', 'goggles'];

// ---------- attacks ----------
// T 0 is the hit (the game's release); before it the wind-up, `antic` seconds of it when there's time, else LEAD of
// its own (the field, where touching is the hit).
const LEAD = 0.16;
const ATTACKS = {
  // Snowball Lob: scoops a big snowball up off the ground with both paws, packs it (it grows), heaves it right up
  // over its head, leaning back on its toes, and lobs it: the whole cub squashes after it; it arcs onto you and bursts.
  snowballLob: {
    antic: 0.62,
    keys: [
      [-0.62, {}],
      // scoop: crouch, both paws down to the snow in front
      [-0.5, { tilt: 18, head: 8, lift: -0.05, shN: -40, elN: -20, shF: -46, elF: -16, _sq: 0.06, _bs: 0.6 }],
      [-0.42, { tilt: 20, head: 10, lift: -0.06, shN: -30, elN: -36, shF: -36, elF: -30, _sq: 0.08, _bs: 1.0 }],
      // packs it
      [-0.34, { tilt: 10, head: 6, lift: -0.03, shN: -60, elN: -70, shF: -64, elF: -66, _sq: 0.04, _bs: 1.5 }],
      [-0.28, { tilt: 8, head: 4, shN: -56, elN: -80, shF: -60, elF: -76, _bs: 1.8 }],
      // heaved overhead, leaning back on its toes
      [-0.16, { tilt: -12, head: -14, lift: 0.04, shN: -170, elN: -30, shF: -176, elF: -26, _sq: -0.1, _bs: 2.1, _ry: 1.6 }],
      [-0.06, { tilt: -16, head: -16, lift: 0.05, shN: -186, elN: -40, shF: -190, elF: -36, _sq: -0.13, _bs: 2.1, _ry: 2.2 }, 'h'],
      // lobbed: arms whip forward and down, the cub squashes after it
      [0, { tilt: 16, head: 4, lift: 0, x: 0.03, shN: -70, elN: -10, shF: -64, elF: -14, _sq: 0.14, _ry: -2, _dk: 0.4 }],
      [0.1, { tilt: 20, head: 8, x: 0.04, shN: -30, elN: -6, shF: -26, elF: -8, _sq: 0.08, _ry: 0.6, _dk: -0.2 }],
      [0.24, { tilt: 6, head: 0, x: 0.02, shN: -16, elN: -20, shF: -14, elF: -20, _sq: -0.03, _ry: 0 }],
      [0.4, { tilt: 0, head: -4, x: 0.005, _sq: 0.02 }],
      [0.62, {}],
    ],
    beats: [[-0.62, { face: 'focus', paws: { N: 'grip', F: 'grip' } }], [-0.5, { ball: 'both' }], [-0.18, { face: 'angry' }], [0, { face: 'happy', ball: null, paws: {} }], [0.45, { face: 'idle' }]],
    field: [[-LEAD, { face: 'angry', ball: 'both', paws: { N: 'grip', F: 'grip' } }]],
    fx: (T, F) => {
      if (T >= 0 && T < 0.75) F.push({ k: 'lob', T });
      if (T > -0.5 && T < -0.3) F.push({ k: 'scoop', T: T + 0.5 });
    },
  },
  // Belly Flop: a deep squat, arms back, then a leap forward and a flop belly-down onto its swim ring: the ring
  // squashes flat, BOING, it bounces the cub back up onto its feet, wobbling.
  bellyFlop: {
    antic: 0.5,
    keys: [
      [-0.5, {}],
      [-0.36, { tilt: 8, head: -4, lift: -0.08, shN: 40, elN: -10, shF: 46, elF: -10, _sq: 0.14, _ry: 1 }],
      [-0.2, { tilt: 10, head: -6, lift: -0.1, shN: 60, elN: -6, shF: 64, elF: -6, _sq: 0.18, _ry: 1.6 }, 'h'],
      // the leap: stretched long, arms flung forward
      [-0.08, { tilt: 30, head: -14, lift: 0.08, hop: 0.2, x: 0.12, shN: -150, elN: -10, shF: -156, elF: -10, _sq: -0.16, _ry: -2 }],
      // the flop: belly down onto the ring
      [0, { tilt: 78, head: -40, lift: -0.1, hop: 0.02, x: 0.26, shN: -170, elN: -10, shF: -170, elF: -10, fyN: 0.3, fyF: 0.36, _sq: 0.2, _ry: -4, _rr: 0.04, _dk: 0.5 }],
      [0.08, { tilt: 80, head: -42, lift: -0.12, x: 0.28, _sq: 0.24, _ry: -5, _dk: -0.3 }],
      // BOING: up off the ring
      [0.22, { tilt: 40, head: -16, lift: 0.04, hop: 0.16, x: 0.24, shN: -100, elN: -40, shF: -110, elF: -40, fyN: 0, fyF: 0, _sq: -0.18, _ry: 2, _dk: 0.4 }],
      [0.38, { tilt: 6, head: 0, lift: 0.02, hop: 0.06, x: 0.16, shN: -40, elN: -30, shF: -40, elF: -30, _sq: -0.06, _ry: 0 }],
      // lands on its feet, wobbling
      [0.5, { tilt: -6, head: 6, lift: -0.04, hop: 0, x: 0.1, shN: 10, elN: -10, shF: 6, _sq: 0.12, _ry: 1.2, _dk: -0.3 }],
      [0.62, { tilt: 4, head: -3, lift: 0, x: 0.06, _sq: -0.04, _ry: -0.6 }],
      [0.76, { tilt: -2, head: 2, x: 0.03, _sq: 0.02, _ry: 0 }],
      [1.0, {}],
    ],
    beats: [[-0.5, { face: 'focus' }], [-0.1, { face: 'happy' }], [0, { face: 'squish' }], [0.2, { face: 'happy' }], [0.6, { face: 'idle' }]],
    field: [[-LEAD, { face: 'happy' }]],
    fx: (T, F) => {
      if (T >= 0 && T < 0.5) F.push({ k: 'flop', T });
      if (T > 0.18 && T < 0.6) F.push({ k: 'boing', T: T - 0.18 });
    },
  },
  // Floatie Bounce: flaps its arms like mad, water wings wobbling, hops up and slams down arms-first: its water
  // wings bounce it like springs, boing, boing, smaller each time, right into you.
  floatieBounce: {
    antic: 0.55,
    keys: [
      [-0.55, {}],
      // flapping (the flaps ride on top: cont)
      [-0.45, { head: -6, tilt: -4, lift: 0.02, shN: -80, elN: -20, shF: -86, elF: -20, _sq: -0.04 }],
      [-0.2, { head: -8, tilt: -6, lift: 0.03, shN: -80, elN: -20, shF: -86, elF: -20, _sq: -0.05 }],
      // a hop up, arms up high
      [-0.1, { head: -12, tilt: -6, lift: 0.06, hop: 0.14, x: 0.04, shN: -170, elN: -20, shF: -176, elF: -20, _sq: -0.14, _pN: 0.25, _pF: 0.25 }],
      // down arms first: the wings hit the floor and squash
      [0, { head: 12, tilt: 40, lift: -0.04, hop: 0.06, x: 0.12, shN: -40, elN: -4, shF: -46, elF: -4, _sq: 0.12, _ry: -2 }],
      // boing
      [0.12, { head: -8, tilt: 10, lift: 0.04, hop: 0.12, x: 0.18, shN: -120, elN: -20, shF: -126, elF: -20, _sq: -0.12, _ry: 2 }],
      [0.24, { head: 10, tilt: 34, lift: -0.02, hop: 0.03, x: 0.22, shN: -44, elN: -6, shF: -50, elF: -6, _sq: 0.1, _ry: -1.4 }],
      // boing (smaller)
      [0.34, { head: -4, tilt: 8, lift: 0.02, hop: 0.06, x: 0.24, shN: -100, elN: -20, shF: -106, elF: -20, _sq: -0.07, _ry: 1.2 }],
      [0.44, { head: 6, tilt: 20, lift: -0.01, hop: 0.01, x: 0.24, shN: -50, elN: -10, shF: -54, elF: -10, _sq: 0.06, _ry: -0.6 }],
      // up on its feet, arms out to balance, a wobble
      [0.58, { head: -2, tilt: -4, lift: 0, hop: 0, x: 0.16, shN: -90, elN: -10, shF: 90, elF: 10, _sq: -0.03, _ry: 0.6, _pN: 0, _pF: 0 }],
      [0.72, { head: 3, tilt: 3, x: 0.08, shN: -70, shF: 70, _sq: 0.02, _ry: 0 }],
      [0.86, { head: -1, tilt: -1, x: 0.03, shN: -20, elN: -10, shF: 16, elF: -10 }],
      [1.05, {}],
    ],
    beats: [[-0.55, { face: 'angry' }], [-0.12, { face: 'happy' }], [0, { face: 'squish' }], [0.1, { face: 'happy' }], [0.24, { face: 'squish' }], [0.32, { face: 'happy' }], [0.56, { face: 'eep' }], [0.8, { face: 'idle' }]],
    field: [[-LEAD, { face: 'angry' }]],
    fx: (T, F) => {
      for (const t0 of [0, 0.24]) if (T >= t0 && T < t0 + 0.35) F.push({ k: 'boing', T: T - t0, s: t0 ? 0.7 : 1 });
    },
    cont: (T, o) => {
      // (its flapping: fast, the far arm a beat after)
      const f = T > -0.5 && T < -0.12 ? 1 : 0;
      o.shN += Math.sin(T * 44) * 34 * f;
      o.shF += Math.sin(T * 44 - 0.7) * 34 * f;
      o.lift += Math.abs(Math.sin(T * 44)) * 0.012 * f;
    },
  },
};

const HURTS = [
  // knocked back: its tummy punched in, the ring jumping up to its chest and dropping back, the duck nodding wildly
  {
    keys: [
      [0, { tilt: -16, head: -18, x: -0.06, lift: 0.02, shN: -60, elN: -30, shF: -50, elF: -30, _sq: -0.1, _ry: -5, _dk: 0.5 }],
      [0.1, { tilt: -12, head: -10, x: -0.07, lift: 0, _sq: 0.1, _ry: -3, _dk: -0.4 }],
      [0.24, { tilt: 6, head: 6, x: -0.04, shN: -20, elN: -20, shF: -16, elF: -20, _sq: 0.04, _ry: 1.4, _dk: 0.3 }],
      [0.4, { tilt: -2, head: -2, x: -0.02, _sq: -0.02, _ry: -0.4 }],
      [0.6, { tilt: 1, head: 1, x: 0, _sq: 0, _ry: 0, _dk: 0 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt', snap: true }], [0.45, { face: 'angry', snap: false }]],
  },
  // a bonk on the head: squashed down, its goggles knocked over its eyes, a dizzy wobble, it shoves them back up
  {
    keys: [
      [0, { tilt: 6, head: 14, lift: -0.06, shN: -20, shF: -20, _sq: 0.2, _gd: 0.9, _ry: 2 }],
      [0.1, { head: 10, lift: -0.04, _sq: 0.06, _gd: 1 }],
      [0.25, { head: -6, tilt: -4, lift: 0, x: -0.01, _sq: -0.06, _ry: 0 }],
      [0.4, { head: 6, tilt: 4, x: 0.01 }],
      [0.55, { head: -8, tilt: -2, ...GOGS, _gd: 1 }],
      [0.68, { head: -10, ...GOGS, shN: -160, shF: -166, _gd: 0 }],
      [0.78, { head: -4, shN: -40, elN: -40, shF: -40, elF: -40, _gd: -0.1, _sq: -0.04 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt', snap: true }], [0.3, { snap: false }], [0.7, { face: 'eep' }]],
  },
];
// Beaten (the half second the game keeps it): bounced up off its ring, it flops over backwards onto its back, feet
// in the air, the ring popping up off it and the duck nodding on, swirly-eyed.
const FALL = [
  [0, { tilt: -14, head: -16, lift: 0.04, hop: 0.05, x: -0.04, shN: -150, elN: -20, shF: -140, elF: -20, _sq: -0.12, _ry: -4, _dk: 0.5 }],
  [0.12, { tilt: -40, head: -22, lift: 0.04, hop: 0.06, x: -0.08, shN: -170, elN: -30, shF: -160, elF: -30, fyN: 0.3, _sq: -0.04, _ry: -6, _dk: -0.4 }],
  [0.26, { tilt: -78, head: -10, lift: -0.16, hop: 0, x: -0.14, shN: -120, elN: -30, shF: -110, elF: -30, fyN: 0.5, fyF: 0.4, _sq: 0.14, _ry: -3, _dk: 0.4 }],
  [0.36, { tilt: -84, head: -14, lift: -0.18, x: -0.15, fyN: 0.56, fyF: 0.44, _sq: -0.04, _ry: -4, _dk: -0.2 }],
  [0.5, { tilt: -82, head: -12, lift: -0.18, x: -0.15, fyN: 0.54, fyF: 0.42, _sq: 0, _ry: -3.6 }],
];

// ---------- its waddle, on top of the base's ----------
// A toddler's waddle (2026-12-09, the player: "the walk waddle is so clunky"; it had been keyed to where it was on
// the floor, so it drifted out of time with its feet): every beat locked to the gait's own phase `gp` (the near
// foot strikes at 0, the far at a half turn). Short steps; its whole body rocks over whichever foot is down, the
// hips leading, the chest and head following a beat later and overshooting (the head nearly level, a little
// late); it rises as the free foot swings through and drops onto the next, squashing as it lands and stretching
// as it rises; its arms paddle out and back opposite its feet, paws flapping a beat behind. The ring and duck
// bounce on that (the painter's springs). Setting off it leans in; pulling up it rocks on past and settles.
// Hunting you: lower, leaning in, arms up, a quicker, stompier rock.
function walkLayer(out, a, m, w, Y, gp) {
  const hunting = (m?.aggroUntil ?? 0) > (a.now ?? 0) || (m?.tauntUntil ?? 0) > (a.now ?? 0) ? 1 : 0;
  const S = (a.mo.ytA ??= {});
  const dt = a.dt ?? 0;
  const dir = m?.dir ?? 1;
  const hk = spring(S, 'hk', hunting, dt, 30, 0.62);
  const h = w * clamp(hk, -0.2, 1.2);
  const sp = speedOf(S, m?.x ?? 0, dt) * dir;
  const go = clamp(sp / 30, -0.5, 1.8);
  const lean = spring(S, 'lean', go, dt, 40, 0.42);
  const lag = lean - go;
  if (w <= 0.001) return 0;
  const ph = gp ?? 0;
  // (over which foot: + the near; each body part a beat later than the one under it)
  const rock = (d) => Math.sin(ph - d);
  // (each footfall: a sharp drop just after the strike, easing back up as the free foot swings through)
  const fall = (v) => {
    const q = (((v % Math.PI) + Math.PI) % Math.PI) / Math.PI;
    return Math.exp(-((q - 0.1) ** 2) / 0.012);
  };
  const land = fall(ph);
  const rise = Math.sin(ph) ** 2;
  const amp = 1 + 0.35 * h;
  out.tilt += (LEAN * (3 * lean + 4 * lag) + 4.6 * rock(0.25) * amp) * w;
  out.pelvis += 3 * rock(0) * w;
  out.waist += -2.6 * rock(0.7) * amp * w;
  out.chest += -1.8 * rock(1.1) * w;
  // (the head stays nearly level: it gives back most of the rock, late, and nods on each landing)
  out.head += (-3.4 * rock(1.2) + 0.9 * land - 0.5 * rise) * amp * w - LEAN * 2 * lag * w;
  out.neckR += -1.6 * rock(1.5) * w;
  out.lift += (0.018 * rise - 0.01 * land) * amp * w;
  // (arms paddling out, opposite the feet, the forearms and paws trailing)
  out.shN += (-12 - 16 * Math.cos(ph - 0.3)) * w - 8 * lag * w;
  out.shF += (-12 + 16 * Math.cos(ph - 0.3)) * w - 8 * lag * w;
  out.elN += (-22 - 12 * Math.cos(ph - 1.0)) * w;
  out.elF += (-22 + 12 * Math.cos(ph - 1.0)) * w;
  out.hwN += 10 * Math.cos(ph - 1.5) * w;
  out.hwF += -10 * Math.cos(ph - 1.5) * w;
  Y.sq += (0.035 * land - 0.012 * rise) * amp * w;
  // hunting: lower, leaning in, both arms up
  out.tilt += LEAN * 6 * h;
  out.lift += -0.02 * h;
  out.shN += -30 * h;
  out.shF += -30 * h;
  out.elN += -30 * h;
  out.elF += -30 * h;
  return hunting;
}

// ---------- the act each frame ----------
export function yetiAct({ out, m, a, t, gp }) {
  const S = (a.mo.ytA ??= {});
  const now = a.now ?? t;
  const dt = Math.max(0, Math.min(0.1, a.dt ?? 0));
  const Y = (a.yeti = { face: null, paws: {}, ball: null, ballS: 1, sq: 0, ringY: 0, ringRot: 0, duck: 0, gogDown: 0, puff: { N: 1, F: 1 }, fx: [] });
  if (a.mo.rig) a.mo.rig.yetiSnap = false;
  for (const k of ['turnC', 'turnP', 'shrugN', 'shrugF', 'neckR', 'chest', 'waist', 'tilt', 'head', 'x', 'lift', 'hop', 'fxN', 'fyN', 'fxF', 'fyF', 'hwN', 'hwF']) out[k] ??= 0;
  if (m?.sheetFace) Y.face = m.sheetFace;
  // its rest: arms hanging a little out over its ring, breathing (its tummy rising and falling, a soft squash)
  const br = Math.sin(t * 2.1);
  const u = (m?.uid ?? 0) % 7;
  Object.assign(out, { shN: -6 + br * 2, elN: -14 - br, shF: -4 - br * 2, elF: -14 + br, hwN: 0, hwF: 0 });
  Y.sq = br * 0.018;
  if (m?.sheetPose) {
    layer(out, a, Y, [[0, m.sheetPose]], [], 0, 1);
    if (m.sheetPaws) Y.paws = m.sheetPaws;
    return;
  }
  const calm = a.calm ?? 1;
  const sway = calm * (1 - (a.walkW ?? 0));
  out.tilt += Math.sin(t * 0.8 + u) * 1.4 * sway;
  out.head += Math.sin(t * 0.6 + u) * 3 * sway;
  out.chest += br * 1.2;

  const walkW = a.walkW ?? 0;
  const hunt = walkLayer(out, a, m, walkW, Y, gp);
  if (hunt && walkW > 0.5) Y.face = 'angry';

  // beaten
  if ((m?.hp ?? 1) <= 0) {
    const D = m.dying ?? 0;
    layer(out, a, Y, FALL, [], D, 1);
    Y.face = 'dead';
    if (a.mo.rig) a.mo.rig.yetiSnap = true;
    Y.fx.push({ k: 'stars', T: D });
    return;
  }

  // a flinch (its two, in turn)
  const hurtAgo = a.hurtAgo ?? 9;
  if (hurtAgo < 0.9) {
    if (S.hurtLast == null || hurtAgo < S.hurtLast) S.hurtN = (S.hurtN ?? (m?.uid ?? 0)) + 1;
    S.hurtLast = hurtAgo;
    const Hd = HURTS[S.hurtN % HURTS.length];
    layer(out, a, Y, Hd.keys, Hd.beats, hurtAgo, 1);
    endPiece(S, now);
    S.inAtk = false;
    return;
  }
  S.hurtLast = null;

  // an attack: winding up, or from its release
  const ph = a.ph ?? { antic: 0, since: -1 };
  if (ph.antic > 0 || ph.since >= 0) {
    if (!S.inAtk) {
      S.atkN = (S.atkN ?? (m?.uid ?? 0)) + 1;
      S.atk = ATTACKS[m?.move] ? m.move : POOL[S.atkN % POOL.length];
      S.wound = ph.antic > 0 && ph.since < 0;
    }
    S.inAtk = true;
    const A = ATTACKS[S.atk];
    const T = ph.since >= 0 ? ph.since - (S.wound ? 0 : LEAD) : -(1 - ph.antic) * A.antic;
    // (no wind-up, in the field: its whole wind-up squeezed into LEAD seconds, every key kept, so it never snaps)
    const keys = S.wound ? A.keys : (A.fieldKeys ??= A.keys.map(([kt, p, hh]) => [kt < 0 ? (kt * LEAD) / A.antic : kt, p, hh]));
    const beats = S.wound ? A.beats : [...(A.field ?? []), ...A.beats.filter(([bt]) => bt >= 0)].sort((p, q) => p[0] - q[0]);
    layer(out, a, Y, keys, beats, T, 1);
    if (a.mo.rig) a.mo.rig.yetiSnap = true;
    if (A.cont) A.cont(T, out);
    A.fx?.(T, Y.fx);
    endPiece(S, now);
    return;
  }
  S.inAtk = false;

  // an idle piece, when it's standing about with time for one
  const free = walkW < 0.05 && !hunt && m?.state !== 'walk' && calm > 0.85;
  if (!S.piece && free && now >= (S.nextAt ?? 0)) {
    const left = m?.restUntil != null ? m.restUntil - now : Infinity;
    S.pn ??= (m?.uid ?? 0) % IDLE_ORDER.length;
    let pick = null;
    for (let i = 0; i < IDLE_ORDER.length && !pick; i++) {
      const n = IDLE_ORDER[(S.pn + i) % IDLE_ORDER.length];
      if (PIECES[n].dur + 0.2 <= left) {
        pick = n;
        S.pn = (S.pn + i + 1) % IDLE_ORDER.length;
      }
    }
    if (m?.sheetPiece) pick = m.sheetPiece;
    if (pick) {
      S.piece = pick;
      S.at = now;
      S.w = 1;
      S.going = true;
    }
  }
  if (S.piece) {
    const P = PIECES[S.piece];
    const T = now - S.at;
    if (!free) S.going = false;
    S.w = S.going ? 1 : Math.max(0, S.w - dt / 0.3);
    if (T >= P.dur || S.w <= 0) endPiece(S, now);
    else {
      const w = sm(S.w);
      layer(out, a, Y, P.keys, P.beats, T, w);
      if (P.cont) {
        const o = {};
        for (const k of Object.keys(out)) o[k] = 0;
        P.cont(T, o);
        for (const [k, v] of Object.entries(o)) out[k] += v * w;
      }
      if (w > 0.5) P.fx?.(T, Y.fx);
    }
  }
}

function endPiece(S, now) {
  if (S.piece) S.nextAt = now + 0.8 + hash(now) * 1.4;
  S.piece = null;
}
// (the painter's channels: '_' keys go to a.yeti, eased by w; the rest onto the pose)
const GEAR = { _sq: 'sq', _ry: 'ringY', _rr: 'ringRot', _dk: 'duck', _gd: 'gogDown', _bs: 'ballS', _hs: 'headSq' };
function layer(out, a, Y, keys, beats, T, w) {
  const P = track(keys, T, out);
  for (const [k, v] of Object.entries(P)) {
    if (GEAR[k]) Y[GEAR[k]] = k === '_bs' ? v : (Y[GEAR[k]] ?? 0) * (k === '_sq' ? 1 : 1 - w) + v * w;
    else if (k === '_pN' || k === '_pF') Y.puff[k[2]] = 1 + v * w;
    else out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w;
  }
  const b = beatAt(beats, T);
  if (w > 0.5) {
    if (b.face) Y.face = b.face;
    if (b.paws) Y.paws = b.paws;
    if (b.ball !== undefined) Y.ball = b.ball;
  }
  if (b.snap && a.mo.rig) a.mo.rig.yetiSnap = true;
}

// ---------- its effects ----------
// In the rig's space (its feet at 0, 0, facing +x), from what its acts asked for (a.yeti.fx). All soft and round:
// snow in white puffs with a lilac shade, frost fog as a soft pale disc, boings as springy curves.
const SNOW = '#ffffff';
const SNOW_D = '#cdd6f2';
function puff(ctx, x, y, r, al = 1) {
  if (al <= 0.01 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.fillStyle = SNOW_D;
  ctx.beginPath();
  ctx.arc(x, y + r * 0.15, r * 1.05, 0, TAU);
  ctx.fill();
  ctx.fillStyle = SNOW;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}
function flakeAt(ctx, x, y, r, rot, al = 1) {
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = r * 0.36;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
  }
  ctx.restore();
}
function boingAt(ctx, x, y, T, s = 1) {
  // two springy curves either side, swelling out and fading
  const u = clamp(T / 0.35, 0, 1);
  const al = 1 - u;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 0.9;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const r = (4 + u * 7) * s;
    ctx.beginPath();
    ctx.arc(x + side * r * 0.5, y, r, side > 0 ? -0.7 : Math.PI - 0.7, side > 0 ? 0.7 : Math.PI + 0.7);
    ctx.stroke();
  }
  ctx.restore();
}
const FX = {
  // its breath fogging the glass in front of its face
  fog: (ctx, f, { mouth }) => {
    const u = clamp(f.T / 1.8, 0, 1);
    const g = clamp(f.T / 0.25, 0, 1);
    const x = mouth[0] + 4.2;
    const y = mouth[1] - 1 - f.n * 0.4;
    ctx.save();
    ctx.globalAlpha *= 0.55 * g * (1 - u * u);
    const r = 2.4 + g * 1.8 + u * 0.8;
    const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(240,248,255,0.95)');
    gr.addColorStop(1, 'rgba(240,248,255,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.55, r, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  },
  // little squeak marks by its sliding paws
  squeak: (ctx, f, { pawN }) => {
    const al = Math.sin(clamp(f.T / 0.7, 0, 1) * Math.PI);
    ctx.save();
    ctx.globalAlpha *= al * 0.9;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.7;
    ctx.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
      const y = pawN[1] - 3 + i * 2.4 + Math.sin(f.T * 30 + i) * 0.4;
      ctx.beginPath();
      ctx.moveTo(pawN[0] + 3, y);
      ctx.quadraticCurveTo(pawN[0] + 4.6, y - 0.8, pawN[0] + 6, y);
      ctx.stroke();
    }
    ctx.restore();
  },
  // air puffing out of the valve
  pfft: (ctx, f, { wingN }) => {
    for (let i = 0; i < 3; i++) {
      const t = f.T - i * 0.12;
      if (t < 0 || t > 0.5) continue;
      const u = t / 0.5;
      puff(ctx, wingN[0] + 3 + u * 7, wingN[1] - 2 - u * 4 + i, 0.8 + u * 1.2, (1 - u) * 0.8);
    }
  },
  tight: (ctx, f, { wingN }) => {
    const al = 1 - clamp(f.T / 0.5, 0, 1);
    ctx.save();
    ctx.globalAlpha *= al;
    ctx.strokeStyle = '#ffd59a';
    ctx.lineWidth = 0.7;
    ctx.lineCap = 'round';
    for (const a0 of [-2.2, -1.6, -1]) {
      const r0 = 4.4 + f.T * 4;
      ctx.beginPath();
      ctx.moveTo(wingN[0] + Math.cos(a0) * r0, wingN[1] + Math.sin(a0) * r0);
      ctx.lineTo(wingN[0] + Math.cos(a0) * (r0 + 2), wingN[1] + Math.sin(a0) * (r0 + 2));
      ctx.stroke();
    }
    ctx.restore();
  },
  boing: (ctx, f, { ring }) => boingAt(ctx, ring[0], ring[1] + 2, f.T, f.s ?? 1),
  // the snowflake it's after, drifting down to its tongue
  flake: (ctx, f, { mouth }) => {
    const T = f.T;
    const caught = 2.85;
    const u = clamp(T / caught, 0, 1);
    const x = mouth[0] + 3 + Math.sin(T * 2.4) * 4 * (1 - u) - 2 * (1 - sm((T - 1.6) / 0.6)) * (1 - u);
    const y = mouth[1] - 26 * (1 - u) - 1;
    flakeAt(ctx, x, y, 1.3, T * 1.4, T > caught - 0.1 ? (caught - T) / 0.1 : 1);
  },
  // its paw prints and its squished face left frosted on the glass (where its paws were as it peeled off), fading
  prints: (ctx, f, { st, pawN, pawF, face }) => {
    st.prints ??= { n: [pawN[0] + 1.6, pawN[1] - 1], f: [pawF[0] + 1.6, pawF[1] - 1], c: [face[0] + 0.6, face[1]] };
    const P = st.prints;
    const al = 0.75 * (1 - clamp((f.T - 0.6) / 1.2, 0, 1));
    ctx.save();
    ctx.globalAlpha *= al;
    ctx.fillStyle = 'rgba(236,246,255,0.85)';
    ctx.strokeStyle = 'rgba(190,214,240,0.8)';
    ctx.lineWidth = 0.3;
    for (const [x, y] of [P.n, P.f]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 1.3, 1.7, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      for (const [dx, dy] of [[-0.6, -2.4], [0.5, -2.6], [1.4, -1.9]]) {
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, 0.5, 0, TAU);
        ctx.fill();
      }
    }
    // (its face: a round frosty smudge)
    const g = ctx.createRadialGradient(P.c[0], P.c[1], 0, P.c[0], P.c[1], 4);
    g.addColorStop(0, 'rgba(236,246,255,0.7)');
    g.addColorStop(1, 'rgba(236,246,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(P.c[0], P.c[1], 1.6, 4, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  },
  bubbles: (ctx, f, { head }) => {
    for (let i = 0; i < 4; i++) {
      const t = (f.T + i * 0.33) % 1.3;
      const u = t / 1.3;
      ctx.save();
      ctx.globalAlpha *= (1 - u) * 0.8;
      ctx.strokeStyle = '#d8f6ff';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.arc(head[0] + 8 + Math.sin(u * 7 + i) * 1.5, head[1] - 4 - u * 12, 0.7 + u * 0.8, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  },
  // the snowball scooped up: a little spray of snow from the ground
  scoop: (ctx, f) => {
    for (let i = 0; i < 4; i++) {
      const u = clamp(f.T / 0.2, 0, 1);
      puff(ctx, 8 + i * 2.2, -1 - u * (2 + i), 0.9 + i * 0.2, 1 - u);
    }
  },
  // the lobbed snowball: an arc forward to the target (or about two of its lengths) and a burst there
  lob: (ctx, f, { a, pawN }) => {
    const T = f.T;
    const fly = 0.38;
    const dist = clamp(Math.abs(((a.m?.target?.x ?? a.m?.x + 40) - (a.m?.x ?? 0))) || 40, 24, 70);
    if (T < fly) {
      const u = T / fly;
      const x0 = pawN[0];
      const y0 = pawN[1] - 4;
      const x = x0 + (dist - x0) * u;
      const y = y0 + (-6 - y0) * u - Math.sin(u * Math.PI) * 14;
      puff(ctx, x, y, 3.4, 1);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(x - 1, y - 1.1, 1.1, 0, TAU);
      ctx.fill();
    } else {
      const u = clamp((T - fly) / 0.35, 0, 1);
      for (let i = 0; i < 7; i++) {
        const an = -Math.PI + (i / 6) * Math.PI;
        puff(ctx, dist + Math.cos(an) * u * 8, -6 + Math.sin(an) * u * 7 + u * u * 4, 1.6 * (1 - u * 0.6), 1 - u);
      }
    }
  },
  // the belly flop's spray of snow either side
  flop: (ctx, f, { ring }) => {
    const u = clamp(f.T / 0.5, 0, 1);
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1;
      const k = 1 + (i >> 1) * 0.5;
      puff(ctx, ring[0] + side * (6 + u * 12 * k), -1 - Math.sin(u * Math.PI) * 5 * k, 1.4 - u * 0.6, 1 - u);
    }
  },
  // beaten: little stars round its head
  stars: (ctx, f, { head }) => {
    for (let i = 0; i < 3; i++) {
      const an = f.T * 6 + (i * TAU) / 3;
      flakeAt(ctx, head[0] + Math.cos(an) * 9, head[1] - 10 + Math.sin(an) * 2.4, 1.2, an, clamp(f.T / 0.15, 0, 1));
    }
  },
};
export function yetiFx(ctx, a, m, B, at) {
  if (!m) return;
  const st = (a.mo.ytFx ??= {});
  const seen = new Set();
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const f of a.yeti?.fx ?? []) {
    seen.add(f.k);
    FX[f.k]?.(ctx, f, { a, st, ...at });
  }
  ctx.restore();
  // (an effect that has stopped forgets where it was left)
  if (!seen.has('prints')) delete st.prints;
}
export { shake, curve };
