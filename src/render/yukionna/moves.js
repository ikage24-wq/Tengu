// The Yuki-onna's moves and acts, "Holiday Mode" (2026-12-10). She never walks: she floats, a hand above the snow, her
// hem pouring away into frost mist, and glides (her gait's steps are switched off: a.strideW 0). She's a snow woman who
// secretly loves summer: she rests with her fan at her chest, and everything she does is her own (the player: unique
// moves, heavily animated, many frames): her idle pieces (fanning herself hot, sneaking a peek back at the summer room's
// door, basking in a sun that isn't there), her glide, her three attacks (Frost Fan, Cold Shoulder, Icicle Hairpin),
// her two flinches and her fall.
//
// Each is a track of key poses run smoothly (movekit), many keys a second, overshoots and settles written in, on top
// of the rig's springs, with beats for her face and hands. Her clothes and gear are thrown about by the keys as well as
// by the painter's springs: '_sq' squashes (+) or stretches (-) her about her middle, '_fo' opens her fan (0 shut .. 1
// spread), '_fr' turns it in her hand (radians, + its tip up), '_fl' flares her hem (+ out), '_hl' lifts it, '_sl'
// flings her sleeves (+ out forward, − trailing back), '_pin' takes her hairpin out of her hair (1 gone), '_hw' whips
// her long hair (+ forward), '_mi' swells her mist. They reach the painter as a.yk.
//
// Her channels: arms in degrees (sh 0 down, negative forward and up; el negative bends the hand forward and up), tilt
// (+ forward), waist, chest and head in degrees, x and lift in body heights.
import { clamp } from '../bossart/kit.js';
import { frontPose, midSwing, turnHold } from '../mobs/turnkit.js';
import { TAU, spring, speedOf } from '../lamiakit/anim.js';
import { sm, beatAt, fluid, layer as layerKeys, attackClock, idlePiece, endPiece, blendActs as blendKit } from '../mobs/movekit.js';

export const MOVES = {};
export const POOL = ['frostFan', 'coldShoulder', 'icicleHairpin'];
// how high she floats above the snow, in body heights
export const HOVER = 0.05;

// ---------- poses she comes back to ----------
// (her rest: the fan held up at her chest in her near hand, her far hand laid at her obi)
const REST = { shN: -26, elN: -84, hwN: 10, shF: -14, elF: -62, hwF: 6 };
// (fanning her face: the fan up beside her cheek)
const FANUP = { shN: -40, elN: -118, hwN: 20 };
// (both hands up at her hairpin)
const PINUP = { shN: -150, elN: -70, hwN: -10 };

// ---------- idle pieces ----------
const PIECES = {
  // "Too hot": she flicks her fan open with a snap and fans her face, fast, eyes shut, leaning back; a long sigh of
  // relief, slower fans; then she snaps it shut and taps it against her other palm, primly, twice.
  fan: {
    dur: 4.6,
    keys: fluid([
      [0, {}],
      [0.24, { ...FANUP, elN: -100, head: 4, tilt: 1, _fo: 0.1, _fr: -0.4 }],
      [0.36, { ...FANUP, head: -2, tilt: -1, _fo: 1, _fr: 0.3, _sq: -0.03 }, 'o'],
      // fanning, quick: the wrist flapping the fan at her face
      [0.5, { ...FANUP, hwN: 40, head: -6, tilt: -3, chest: -2, _fo: 1, _fr: 0.6, _hw: -0.2 }],
      [0.62, { ...FANUP, hwN: 0, head: -5, tilt: -3, _fo: 1, _fr: 0, _hw: 0.1 }],
      [0.74, { ...FANUP, hwN: 40, head: -7, tilt: -4, _fo: 1, _fr: 0.6, _hw: -0.25 }],
      [0.86, { ...FANUP, hwN: 0, head: -6, tilt: -4, _fo: 1, _fr: 0, _hw: 0.1 }],
      [0.98, { ...FANUP, hwN: 40, head: -8, tilt: -5, _fo: 1, _fr: 0.6, _hw: -0.3 }],
      [1.1, { ...FANUP, hwN: 0, head: -7, tilt: -5, _fo: 1, _fr: 0, _hw: 0.1 }],
      // the sigh: leaning right back, shoulders dropping
      [1.5, { ...FANUP, shN: -34, hwN: 20, head: -9, tilt: -4, chest: -3, lift: 0.012, _fo: 1, _fr: 0.3, _sq: -0.04, _hw: -0.2 }],
      [2.1, { ...FANUP, shN: -30, hwN: 14, shF: -6, elF: -40, head: -10, tilt: -4, chest: 2, lift: -0.008, _fo: 1, _fr: 0.2, _sq: 0.04 }, 'h'],
      // slower now
      [2.4, { ...FANUP, hwN: 36, head: -8, tilt: -3, _fo: 1, _fr: 0.5 }],
      [2.7, { ...FANUP, hwN: 4, head: -7, tilt: -3, _fo: 1, _fr: 0.05 }],
      [3.0, { ...FANUP, hwN: 34, head: -8, tilt: -3, _fo: 1, _fr: 0.5 }],
      // snap: shut
      [3.24, { shN: -30, elN: -96, hwN: 0, head: 2, tilt: 1, _fo: 0, _fr: 0, _sq: 0.04 }, 'o'],
      // tap, tap on her palm
      [3.5, { shN: -36, elN: -70, hwN: 30, shF: -30, elF: -76, hwF: 20, head: 6, tilt: 2, _fr: -0.6 }],
      [3.62, { shN: -40, elN: -60, hwN: 50, shF: -30, elF: -76, hwF: 20, head: 7, _fr: -0.9, _sq: 0.02 }],
      [3.74, { shN: -36, elN: -70, hwN: 30, shF: -30, elF: -76, head: 6, _fr: -0.6 }],
      [3.86, { shN: -40, elN: -60, hwN: 50, shF: -30, elF: -76, head: 7, _fr: -0.9, _sq: 0.02 }],
      [4.1, { head: 2, _fr: 0, _sq: 0 }],
      [4.6, {}],
    ]),
    beats: [[0, { face: 'idle' }], [0.4, { face: 'sigh', hands: { N: 'fan' } }], [1.4, { face: 'bask' }], [2.3, { face: 'sigh' }], [3.2, { face: 'idle' }], [3.46, { face: 'cold', hands: { N: 'fan', F: 'open' } }], [4.0, { face: 'idle', hands: { N: 'fan' } }]],
    fx: (T, F) => {
      for (const s of [0.5, 0.74, 0.98, 2.4, 3.0]) if (T >= s && T < s + 0.42) F.push({ k: 'breeze', T: T - s, s });
      if (T >= 1.5 && T < 2.3) F.push({ k: 'sighPuff', T: T - 1.5 });
    },
  },
  // "Just checking": she glances back over her shoulder (at the summer room's door), leans away to see, then hides her
  // smile behind her fan and giggles, her shoulders shaking; a last sly look back, and she straightens up, innocent.
  peek: {
    dur: 4.4,
    keys: fluid([
      [0, {}],
      [0.3, { head: 10, neckR: 6, chest: -3, tilt: -4, x: -0.01 }],
      // leaning back to see
      [0.7, { head: 16, neckR: 10, chest: -6, waist: -6, tilt: -9, x: -0.03, shF: 20, elF: -20, lift: 0.01, _hw: 0.4 }, 'o'],
      [1.3, { head: 18, neckR: 10, chest: -7, waist: -7, tilt: -10, x: -0.035, shF: 22, elF: -20, lift: 0.012 }, 'h'],
      // back round: fan up over her mouth
      [1.6, { ...FANUP, shN: -46, elN: -110, hwN: -10, head: -4, neckR: 0, chest: 2, waist: 0, tilt: 2, x: 0, _fo: 0.85, _fr: 1.3, _hw: -0.2 }],
      // giggling: shoulders bobbing
      [1.76, { ...FANUP, shN: -46, elN: -112, hwN: -10, head: -2, chest: 3, tilt: 3, lift: 0.01, _fo: 0.85, _fr: 1.3, _sq: -0.03 }],
      [1.88, { ...FANUP, shN: -46, elN: -110, hwN: -10, head: 2, chest: 1, tilt: 1, lift: -0.006, _fo: 0.85, _fr: 1.3, _sq: 0.03 }],
      [2.0, { ...FANUP, shN: -46, elN: -112, hwN: -10, head: -2, chest: 3, tilt: 3, lift: 0.01, _fo: 0.85, _fr: 1.3, _sq: -0.03 }],
      [2.12, { ...FANUP, shN: -46, elN: -110, hwN: -10, head: 2, chest: 1, tilt: 1, lift: -0.006, _fo: 0.85, _fr: 1.3, _sq: 0.03 }],
      [2.24, { ...FANUP, shN: -46, elN: -112, hwN: -10, head: -1, chest: 3, tilt: 3, lift: 0.01, _fo: 0.85, _fr: 1.3, _sq: -0.02 }],
      [2.5, { ...FANUP, shN: -44, elN: -108, hwN: -10, head: 0, chest: 1, tilt: 1, lift: 0, _fo: 0.85, _fr: 1.3, _sq: 0 }, 'h'],
      // one more sly look back
      [2.9, { ...FANUP, shN: -44, elN: -108, hwN: -10, head: 12, neckR: 6, chest: -3, tilt: -4, _fo: 0.85, _fr: 1.3 }],
      [3.3, { ...FANUP, shN: -44, elN: -108, hwN: -10, head: 13, neckR: 6, chest: -3, tilt: -4, _fo: 0.85, _fr: 1.3 }, 'h'],
      // innocent: straight up, fan down and shut
      [3.6, { head: -6, neckR: 0, chest: 2, tilt: 1, lift: 0.006, _fo: 0, _fr: 0, _sq: -0.03, _hw: -0.15 }, 'o'],
      [4.4, {}],
    ]),
    beats: [[0, { face: 'idle' }], [0.3, { face: 'peek' }], [1.56, { face: 'happy', hands: { N: 'fan' } }], [2.6, { face: 'peek' }], [3.5, { face: 'blink' }], [3.7, { face: 'idle' }]],
    fx: (T, F) => {
      if (T >= 1.7 && T < 2.6) F.push({ k: 'giggle', T: T - 1.7 });
    },
  },
  // "Sunbathing": she tips her face up to a sun that isn't there (it's a blizzard out here), eyes shut, the fan opened
  // over her brow like a parasol, her far arm stretched out lazily; she sways in it, blissful... a gust of snow hits her,
  // a shiver right through her, and she huffs and settles back to her rest.
  bask: {
    dur: 4.8,
    keys: fluid([
      [0, {}],
      [0.4, { shN: -150, elN: -40, hwN: 30, head: -12, neckR: -4, chest: -4, tilt: -4, lift: 0.01, _fo: 1, _fr: -1.4, _sq: -0.03 }, 'o'],
      [0.9, { shN: -154, elN: -36, hwN: 30, shF: 70, elF: -14, hwF: -20, head: -14, neckR: -5, chest: -5, tilt: -5, lift: 0.016, _fo: 1, _fr: -1.4, _sq: -0.04 }],
      // swaying in it
      [1.5, { shN: -150, elN: -38, shF: 74, elF: -12, head: -20, chest: -7, tilt: -6, waist: 4, lift: 0.014, _fo: 1, _fr: -1.4, _hw: -0.15 }],
      [2.1, { shN: -152, elN: -36, shF: 68, elF: -16, head: -14, chest: -5, tilt: -5, waist: -3, lift: 0.018, _fo: 1, _fr: -1.4, _hw: 0.1 }],
      [2.7, { shN: -150, elN: -38, shF: 72, elF: -12, head: -21, chest: -7, tilt: -6, waist: 3, lift: 0.014, _fo: 1, _fr: -1.4 }, 'h'],
      // a gust: the shiver
      [2.86, { shN: -60, elN: -100, hwN: 0, shF: -40, elF: -100, head: 6, chest: 4, tilt: 4, waist: 0, lift: -0.01, _fo: 0.4, _fr: 0, _sq: 0.08, _hw: 0.5, _sl: -0.6 }],
      [3.2, { shN: -60, elN: -104, shF: -44, elF: -104, head: 4, chest: 3, tilt: 3, lift: -0.008, _fo: 0, _sq: 0.06, _hw: 0.3 }],
      // the huff
      [3.5, { shN: -30, elN: -90, shF: -20, elF: -70, head: -10, chest: -3, tilt: -2, lift: 0.01, _sq: -0.04, _hw: -0.2 }, 'o'],
      [4.0, { head: 4, chest: 1, tilt: 1, _sq: 0.02 }],
      [4.8, {}],
    ]),
    beats: [[0, { face: 'idle' }], [0.3, { face: 'bask', hands: { N: 'fan', F: 'open' } }], [2.82, { face: 'surprised', hands: { N: 'fan' } }], [3.0, { face: 'hurt' }], [3.44, { face: 'cold' }], [4.2, { face: 'idle' }]],
    fx: (T, F) => {
      if (T >= 0.9 && T < 2.8) F.push({ k: 'bask', T: T - 0.9 });
      if (T >= 2.8 && T < 3.5) F.push({ k: 'gust', T: T - 2.8 });
    },
    cont: (T, o) => {
      // (the shiver: her whole body trembling side to side, fast, her head a beat behind)
      const f = T > 2.86 && T < 3.4 ? Math.sin(Math.PI * ((T - 2.86) / 0.54)) : 0;
      o.waist += Math.sin(T * 52) * 5 * f;
      o.head += Math.sin(T * 52 - 1) * 5 * f;
    },
  },
};
const IDLE_ORDER = ['fan', 'peek', 'bask'];

// ---------- attacks ----------
// T 0 is the hit (the game's release); before it the wind-up, `antic` seconds when there's time, else LEAD of its
// own (the field, where touching is the hit).
const LEAD = 0.16;
const ATTACKS = {
  // Frost Fan: she snaps her fan open and draws it back, high behind her head, her whole body coiling away from you,
  // sleeves swinging back... and sweeps it down and through in one great arc: a crescent of frost flies off its edge at
  // you. She follows right through, low, her sleeves flung out after it, then snaps the fan shut with a flick.
  frostFan: {
    antic: 0.72,
    keys: fluid([
      [-0.72, {}],
      [-0.6, { shN: -60, elN: -100, hwN: 10, head: 4, _fo: 1, _fr: 0, _sq: 0.03 }, 'o'],
      // drawn back high, coiled away
      [-0.4, { shN: -170, elN: -40, hwN: -20, shF: 40, elF: -30, head: 8, chest: -8, waist: -8, tilt: -8, x: -0.02, lift: 0.01, _fo: 1, _fr: -0.8, _sq: -0.05, _sl: -0.5, _hw: 0.2 }],
      [-0.16, { shN: -186, elN: -30, hwN: -30, shF: 50, elF: -26, head: 10, chest: -10, waist: -10, tilt: -10, x: -0.03, lift: 0.016, _fo: 1, _fr: -1, _sq: -0.06, _sl: -0.6 }, 'h'],
      // the sweep: down and through
      [-0.04, { shN: -110, elN: -20, hwN: -10, shF: 10, elF: -30, head: -2, chest: 4, waist: 4, tilt: 6, x: 0.03, lift: 0, _fo: 1, _fr: 0.2, _sq: 0.02, _sl: 0.4, _hw: -0.3 }],
      [0, { shN: -60, elN: -10, hwN: 10, shF: -10, elF: -40, head: -6, chest: 8, waist: 8, tilt: 12, x: 0.06, lift: -0.012, _fo: 1, _fr: 0.6, _sq: 0.06, _sl: 1, _fl: 0.4, _hw: -0.5 }],
      // following through low
      [0.12, { shN: -10, elN: -10, hwN: 20, shF: -40, elF: -50, head: -4, chest: 10, waist: 10, tilt: 14, x: 0.07, lift: -0.02, _fo: 1, _fr: 0.9, _sq: 0.08, _sl: 1.1, _fl: 0.5 }, 'o'],
      [0.36, { shN: -20, elN: -40, hwN: 10, shF: -30, elF: -50, head: 0, chest: 4, waist: 4, tilt: 6, x: 0.05, lift: -0.008, _fo: 1, _fr: 0.5, _sq: 0.02, _sl: 0.4, _fl: 0.1 }],
      // snap: shut, a flick
      [0.56, { shN: -40, elN: -96, hwN: -10, head: -4, chest: 0, waist: 0, tilt: 0, x: 0.02, lift: 0.006, _fo: 0, _fr: -0.4, _sq: -0.03, _sl: 0, _fl: 0 }, 'o'],
      [0.74, { shN: -34, elN: -90, hwN: 30, head: 2, _fr: 0.3, _sq: 0.02 }],
      [1.1, {}],
    ]),
    beats: [[-0.72, { face: 'cold', hands: { N: 'fan' } }], [-0.4, { face: 'aim' }], [-0.04, { face: 'cold' }], [0.36, { face: 'peek' }], [0.6, { face: 'idle' }]],
    field: [[-LEAD, { face: 'cold', hands: { N: 'fan' } }]],
    fx: (T, F) => {
      if (T >= -0.06 && T < 0.6) F.push({ k: 'frostArc', T: T + 0.06 });
    },
  },
  // Cold Shoulder: she turns her shoulder on you, chin up, a little huff, and spins: once right round on the spot (a
  // full turn seen through the front), her sleeves and hem flaring out wide, the coral lining flashing in a ring; out of
  // the spin she checks into you shoulder first, an icy burst where it lands. Then she brushes the frost off it.
  coldShoulder: {
    antic: 0.76,
    keys: fluid([
      [-0.76, {}],
      // turning her shoulder: the huff
      [-0.62, { shN: 10, elN: -100, hwN: 10, shF: -30, elF: -90, head: -12, neckR: -6, chest: -6, waist: -6, tilt: -4, _sq: -0.04, _hw: 0.3 }, 'o'],
      [-0.5, { shN: 14, elN: -104, shF: -30, elF: -90, head: -14, neckR: -6, chest: -8, waist: -10, tilt: -6, lift: 0.01, _sq: -0.05 }],
      // the spin: arms out, everything flaring (her arms swung wide over a quarter second: a quicker snap popped)
      [-0.25, { shN: -80, elN: -10, hwN: 0, shF: 80, elF: 10, head: -4, chest: 0, waist: 0, tilt: 0, lift: 0.03, _sq: -0.06, _fl: 1, _hl: 3, _sl: 0.8, _mi: 0.6 }],
      [-0.15, { shN: -84, elN: -8, shF: 84, elF: 8, head: -2, tilt: 2, lift: 0.04, _sq: -0.05, _fl: 1.3, _hl: 4, _sl: 1, _mi: 0.8 }],
      // shoulder first, into you
      [0, { shN: 30, elN: -110, hwN: 0, shF: 20, elF: -100, head: 8, neckR: 4, chest: 10, waist: 10, tilt: 14, x: 0.1, lift: -0.01, _sq: 0.1, _fl: 0.5, _hl: 1, _sl: -0.4, _mi: 0.4 }],
      [0.08, { shN: 34, elN: -104, shF: 24, elF: -96, head: 6, chest: 8, waist: 8, tilt: 10, x: 0.12, _sq: 0.04, _fl: 0.2 }, 'o'],
      // brushing the frost off her shoulder
      [0.36, { shN: 20, elN: -100, shF: -130, elF: -60, hwF: 20, head: 6, neckR: 6, chest: 2, waist: 2, tilt: 2, x: 0.08, _fl: 0, _hl: 0, _sl: 0, _mi: 0 }],
      [0.48, { shF: -110, elF: -70, hwF: -20, head: 8 }],
      [0.6, { shF: -130, elF: -60, hwF: 20, head: 6 }],
      [0.72, { shF: -110, elF: -70, hwF: -20, head: 8 }],
      [0.96, { head: -6, x: 0.02, _sq: -0.03 }, 'o'],
      [1.3, {}],
    ]),
    beats: [[-0.76, { face: 'cold' }], [-0.4, { face: 'happy', hands: { N: 'open', F: 'open' } }], [-0.04, { face: 'cold', hands: { N: 'fan' } }], [0.32, { face: 'peek', hands: { N: 'fan', F: 'open' } }], [0.92, { face: 'idle', hands: { N: 'fan' } }]],
    field: [[-LEAD, { face: 'cold' }]],
    fx: (T, F) => {
      if (T >= 0 && T < 0.6) F.push({ k: 'chill', T });
      if (T >= 0.38 && T < 0.9) F.push({ k: 'brush', T: T - 0.38 });
    },
    cont: (T, o) => {
      // the spin: her body turned through the front and round (the painter reads a.yk.spin, 0..1 a full turn)
      o._spin = T > -0.38 && T < -0.02 ? sm((T + 0.38) / 0.36) : 0;
    },
  },
  // Icicle Hairpin: she reaches up and draws the icicle pin out of her hair with a little flourish (her hair swinging
  // loose behind her), winds back, and throws it: it spins away at you trailing frost... and comes curving back like a
  // boomerang. She catches it without looking and slides it back into her hair, a pat to settle it.
  icicleHairpin: {
    antic: 0.74,
    keys: fluid([
      [-0.74, {}],
      // reaching up for it
      [-0.6, { ...PINUP, head: 6, neckR: 2, chest: -2, tilt: -2, _sq: -0.03 }],
      [-0.5, { ...PINUP, shN: -156, head: 8, chest: -3, tilt: -3 }],
      // drawn out, the flourish
      [-0.38, { shN: -120, elN: -40, hwN: 20, head: -4, chest: -4, tilt: -4, _pin: 1, _hw: 0.6, _sq: -0.04 }],
      // wound back
      [-0.2, { shN: 40, elN: -100, hwN: 30, shF: -40, elF: -40, head: 6, chest: -8, waist: -8, tilt: -8, x: -0.02, _pin: 1, _sl: -0.6, _sq: -0.04 }, 'h'],
      // the throw
      [-0.04, { shN: -100, elN: -30, hwN: -10, shF: 20, elF: -30, head: -4, chest: 6, waist: 6, tilt: 8, x: 0.02, _pin: 1, _sl: 0.5 }],
      [0, { shN: -80, elN: -6, hwN: -20, shF: 30, elF: -20, head: -6, chest: 10, waist: 10, tilt: 12, x: 0.04, _pin: 1, _sl: 1, _sq: 0.06, _hw: -0.4 }],
      [0.12, { shN: -60, elN: -10, hwN: 0, shF: 20, chest: 8, waist: 8, tilt: 9, x: 0.05, _pin: 1, _sl: 0.8 }, 'o'],
      // waiting for it, hand out behind her ear
      [0.4, { shN: -150, elN: -50, hwN: 10, shF: -20, elF: -60, head: -2, chest: 0, waist: 0, tilt: 0, x: 0.02, _pin: 1, _sl: 0 }],
      // caught (T 0.6)
      [0.62, { shN: -156, elN: -56, hwN: 20, head: 4, tilt: 1, _pin: 1, _sq: 0.04 }, 'o'],
      // slid back in, a pat
      [0.82, { ...PINUP, head: 6, _pin: 0, _sq: 0 }],
      [0.94, { ...PINUP, elN: -80, head: 7, _pin: 0, _sq: 0.02 }],
      [1.06, { ...PINUP, head: 6, _pin: 0 }],
      [1.4, {}],
    ]),
    beats: [[-0.74, { face: 'aim', hands: { N: 'pinch' } }], [-0.36, { face: 'cold', hands: { N: 'pinch' } }], [-0.02, { face: 'aim', hands: { N: 'open' } }], [0.4, { face: 'peek', hands: { N: 'open' } }], [0.6, { face: 'happy', hands: { N: 'pinch' } }], [1.08, { face: 'idle', hands: { N: 'fan' } }]],
    field: [[-LEAD, { face: 'aim', hands: { N: 'pinch' } }]],
    fx: (T, F) => {
      if (T >= 0 && T < 0.62) F.push({ k: 'pin', T });
    },
  },
};

const HURTS = [
  // knocked back: she flies back a step, sleeves and hair flung forward after her, hem streaming, eyes squeezed shut
  {
    keys: [
      [0, { tilt: -14, head: -12, x: -0.05, lift: 0.02, shN: -60, elN: -30, shF: 40, elF: -20, _sq: -0.08, _sl: 1, _fl: 0.6, _hw: 0.8, _mi: 0.5 }],
      [0.08, { x: -0.1, _sl: 0.8 }],
      [0.2, { tilt: -4, head: -2, x: -0.1, lift: -0.01, shN: -40, elN: -60, shF: 20, elF: -50, _sq: 0.06, _sl: 0.2, _fl: 0.2, _hw: 0.2 }],
      [0.4, { tilt: 3, head: 4, x: -0.05, lift: 0, ...REST, _sq: -0.02, _fl: 0, _hw: -0.2, _mi: 0 }],
      [0.64, { tilt: -1, x: -0.01, _sq: 0.01 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt', snap: true, hands: { N: 'fan', F: 'open' } }], [0.3, { snap: false }], [0.46, { face: 'cold', hands: { N: 'fan' } }]],
  },
  // spun half round by it: her fan knocked loose, juggled once in the air... caught, and a cold look
  {
    keys: [
      [0, { tilt: 8, head: 14, waist: 12, lift: -0.02, shN: -120, elN: -10, shF: -30, elF: -60, _sq: 0.1, _hw: -0.6, _sl: -0.6, _fo: 0.5, _fr: 1.2 }],
      [0.14, { head: -10, waist: -10, tilt: -6, lift: 0.02, shN: -150, elN: -40, _sq: -0.06, _fo: 1, _fr: 2.8 }],
      [0.28, { head: 6, waist: 6, tilt: 2, shN: -90, elN: -70, _sq: 0.04, _fo: 0.3, _fr: 4.2 }],
      [0.42, { head: 0, waist: 0, tilt: 0, ...REST, _sq: -0.02, _fo: 0, _fr: 0, _hw: 0 }],
      [0.7, { head: -4, _sq: 0 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt', snap: true, hands: { N: 'open' } }], [0.2, { face: 'surprised', snap: false }], [0.4, { face: 'cold', hands: { N: 'fan' } }]],
  },
];
// Beaten (the half second the game keeps her): she wilts. Her eyes swirl, she sways, and sinks slowly down to the snow
// as her mist spills out, settling on her side in a pool of her own kimono, her fan dropped beside her.
const FALL = [
  [0, { tilt: -10, head: -14, lift: 0.02, shN: -30, elN: -40, shF: 20, elF: -30, _sq: -0.04, _hw: 0.4, _sl: 0.6, _mi: 0.4, _fo: 0.2 }],
  [0.12, { tilt: 8, head: 10, waist: 6, lift: -0.02, shN: 10, elN: -20, shF: 10, elF: -20, _sq: 0.06, _mi: 0.8 }],
  [0.26, { tilt: -40, head: -6, waist: -4, lift: -0.1, x: -0.04, shN: -60, elN: -10, shF: 60, elF: -10, _sq: 0.12, _fl: 0.6, _mi: 1.4, _hw: -0.4 }],
  [0.38, { tilt: -84, head: -4, waist: 0, lift: -0.16, x: -0.08, shN: -150, elN: -10, shF: 140, elF: -10, _sq: 0.06, _fl: 1, _mi: 1.6 }],
  [0.5, { tilt: -86, head: -6, lift: -0.17, x: -0.08, shN: -150, elN: -12, shF: 140, elF: -12, _sq: 0.04, _fl: 1, _mi: 1.6 }],
];

// ---------- her glide, on top of her rest ----------
// She drifts: leaning a little into her speed, rising and sinking on a slow swell (a phase of her own, carried), her
// sleeves and hem trailing back and her mist streaming out behind (the painter's springs); hunting, she leans in more,
// her fan held out ready.
function glideLayer(out, a, m, w, Y, S, dt) {
  const dir = m?.dir ?? 1;
  const hunting = (m?.aggroUntil ?? 0) > (a.now ?? 0) ? 1 : 0;
  const h = w * clamp(spring(S, 'hk', hunting, dt, 30, 0.62), -0.2, 1.2);
  const sp = speedOf(S, m?.x ?? 0, dt) * dir;
  const go = clamp(sp / 30, -0.5, 1.8);
  const lean = spring(S, 'lean', go, dt, 40, 0.45);
  const lag = lean - go;
  // (the swell's own phase, carried: never the clock times a changing speed)
  S.gph = ((S.gph ?? 0) + dt * (1.8 + 1 * Math.abs(go))) % (TAU * 64);
  if (w <= 0.001) return hunting;
  const ph = S.gph;
  out.tilt += (6 * lean + 5 * lag) * w;
  out.lift += 0.016 * Math.sin(ph) * w;
  out.head += (-3 * lean - 2 * Math.sin(ph - 0.8)) * w;
  out.waist += 2 * Math.sin(ph - 0.4) * w;
  out.shF += (14 + 6 * Math.sin(ph - 0.6)) * w;
  out.elF += 10 * w;
  Y.slv += -0.3 * lean * w;
  Y.mist += 0.3 * Math.abs(lean) * w;
  out.tilt += 4 * h;
  out.shN += -16 * h;
  out.elN += 20 * h;
  return hunting;
}

// ---------- the act each frame ----------
export function yukiAct(o) {
  const { out, a } = o;
  const S = (a.mo.ykA ??= {});
  const mode = act(o, S);
  blendActs(out, a.yk, S, mode, Math.max(0, Math.min(0.1, a.dt ?? 0)));
  // Turning round (a.turnF, render/mobs/rig.js: a real turn through a front view, never a flip): she comes round to
  // face us upright, her hands folded together low in front of her obi, so the moment her drawing changes sides both
  // sides look alike (tests/turns.test.js).
  const f = frontPose(out, a, FRONT);
  // (she never steps: she floats)
  a.strideW = 0;
  a.yk.front = f;
  if (f > 0) {
    const mid = midSwing(f);
    // (her far arm swung out clear of her side on the way, so it comes round in front of her)
    out.shF += 30 * mid;
    out.lift += 0.02 * mid;
  }
  if (turnHold(S, a) && a.mo.rig) a.mo.rig.ykSnap = true;
  // (she floats HOVER above the snow, set down as she's beaten; eased, never snapped)
  const D = (o.m?.hp ?? 1) <= 0 ? sm((o.m.dying ?? 0) / 0.4) : 0;
  const goalH = HOVER * (1 - D);
  S.hov = S.hov == null || D > 0 ? goalH : S.hov + (goalH - S.hov) * Math.min(1, (a.dt ?? 0) * 6);
  out.lift += S.hov;
}
// (facing us: upright and square, her hands folded low in front of her obi, mirrored)
const FRONT = { x: 0, tilt: 0, pelvis: 0, waist: 0, chest: 0, neckR: 0, head: 0, fxN: 0, fyN: 0, fxF: 0, fyF: 0, toeN: 0, toeF: 0, shN: 12, elN: 36, hwN: 0, shF: -12, elF: -36, hwF: 0, shrugN: 0, shrugF: 0, reachN: 0, reachF: 0, drop: 0, turnC: 0, turnP: 0 };
const BLEND = 0.22;
const GEAR_NUM = ['sq', 'fanOpen', 'fanRot', 'flare', 'hemLift', 'slv', 'pin', 'hair', 'mist', 'spin'];
function blendActs(out, Y, S, mode, dt) {
  // (up again after a fall: she rises back up over half a second, never springing up in one beat)
  blendKit(S, mode, out, Y, dt, { names: GEAR_NUM, rest: () => 0, blend: S.mode === 'fall' && mode !== 'fall' ? 0.55 : BLEND });
}
function act({ out, m, a, t }, S) {
  const now = a.now ?? t;
  const dt = Math.max(0, Math.min(0.1, a.dt ?? 0));
  const Y = (a.yk = { face: null, hands: {}, sq: 0, fanOpen: 0, fanRot: 0, flare: 0, hemLift: 0, slv: 0, pin: 0, hair: 0, mist: 0, spin: 0, fx: [] });
  if (a.mo.rig) a.mo.rig.ykSnap = false;
  for (const k of ['drop', 'turnC', 'turnP', 'shrugN', 'shrugF', 'neckR', 'chest', 'waist', 'tilt', 'pelvis', 'head', 'x', 'lift', 'hop', 'fxN', 'fyN', 'fxF', 'fyF', 'hwN', 'hwF', 'toeN', 'toeF']) out[k] ??= 0;
  if (m?.sheetFace) Y.face = m.sheetFace;
  // her rest: floating upright, the fan at her chest, her far hand at her obi, breathing; a slow bob on the air
  const br = Math.sin(t * 2.1);
  const u = (m?.uid ?? 0) % 7;
  Object.assign(out, { ...REST, shN: REST.shN + br * 1.4, elN: REST.elN - br * 1.6, shF: REST.shF - br, tilt: 0, pelvis: 0, waist: 0, chest: br * 1.2, head: 0, x: 0, hop: 0, drop: 0, fxN: 0, fxF: 0, fyN: 0, fyF: 0, lift: Math.sin(t * 1.4 + u) * 0.005 });
  Y.sq = br * 0.003;
  Y.hands = { N: 'fan' };
  if (m?.sheetPose) {
    layer(out, a, Y, [[0, m.sheetPose]], [], 0, 1);
    if (m.sheetHands) Y.hands = m.sheetHands;
    return 'sheet';
  }
  const calm = a.calm ?? 1;
  const sway = calm * (1 - (a.walkW ?? 0));
  out.tilt += Math.sin(t * 0.7 + u) * 0.5 * sway;
  out.head += Math.sin(t * 0.55 + u) * 0.9 * sway;

  const walkW = a.walkW ?? 0;
  const hunt = glideLayer(out, a, m, walkW, Y, S, dt);
  if (hunt && walkW > 0.5) Y.face = 'cold';

  // beaten
  if ((m?.hp ?? 1) <= 0) {
    const D = m.dying ?? 0;
    layer(out, a, Y, FALL, [], D, 1);
    Y.face = D < 0.1 ? 'hurt' : 'dizzy';
    Y.hands = { N: 'open', F: 'open' };
    Y.fanDropped = D > 0.2;
    if (a.mo.rig) a.mo.rig.ykSnap = true;
    Y.fx.push({ k: 'stars', T: D });
    if (D > 0.3) Y.fx.push({ k: 'settle', T: D - 0.3 });
    return 'fall';
  }

  // a flinch (her two, in turn)
  const hurtAgo = a.hurtAgo ?? 9;
  if (hurtAgo < 0.9) {
    if (S.hurtLast == null || hurtAgo < S.hurtLast) S.hurtN = (S.hurtN ?? (m?.uid ?? 0)) + 1;
    S.hurtLast = hurtAgo;
    const Hd = HURTS[S.hurtN % HURTS.length];
    layer(out, a, Y, Hd.keys, Hd.beats, hurtAgo, 1);
    endPiece(S, now);
    S.inAtk = false;
    return `hurt${S.hurtN}`;
  }
  S.hurtLast = null;

  // an attack: winding up, or from its release
  const atk = attackClock(S, a, m, ATTACKS, POOL, { lead: LEAD });
  if (atk) {
    const { A, keys, beats, T } = atk;
    layer(out, a, Y, keys, beats, T, 1);
    if (a.mo.rig) a.mo.rig.ykSnap = true;
    if (A.cont) {
      const o = { ...out, _spin: 0 };
      A.cont(T, o);
      for (const k of Object.keys(out)) out[k] = o[k];
      Y.spin = o._spin;
    }
    A.fx?.(T, Y.fx);
    endPiece(S, now);
    return `atk${atk.n}`;
  }

  // an idle piece, when she's floating about with time for one
  const free = walkW < 0.05 && !hunt && m?.state !== 'walk' && calm > 0.85;
  const left = m?.restUntil != null ? m.restUntil - now : Infinity;
  const ip = idlePiece(S, now, dt, { pieces: PIECES, order: IDLE_ORDER, free, left, uid: m?.uid ?? 0, pick: m?.sheetPiece ?? null });
  if (ip) {
    const { P, T, w } = ip;
    layer(out, a, Y, P.keys, P.beats, T, w);
    if (P.cont) {
      const o = { waist: 0, head: 0 };
      P.cont(T, o);
      out.waist += o.waist * w;
      out.head += o.head * w;
    }
    if (w > 0.5) P.fx?.(T, Y.fx);
  }
  return 'base';
}

// (the painter's channels: '_' keys go to a.yk, eased in by w; the rest onto the pose)
const GEAR = { _sq: 'sq', _fo: 'fanOpen', _fr: 'fanRot', _fl: 'flare', _hl: 'hemLift', _sl: 'slv', _pin: 'pin', _hw: 'hair', _mi: 'mist' };
function layer(out, a, Y, keys, beats, T, w) {
  layerKeys(out, Y, keys, T, w, { map: GEAR, rest: {}, add: ['sq'] });
  const b = beatAt(beats, T);
  if (w > 0.5) {
    if (b.face) Y.face = b.face;
    if (b.hands) Y.hands = b.hands;
  }
  if (b.snap && a.mo.rig) a.mo.rig.ykSnap = true;
}

// ---------- her effects ----------
// In the rig's space (her middle at 0 on the snow, facing +x), from what her acts asked for (a.yk.fx). Soft and round,
// never spiky: frost as round-armed flakes and soft crescents, breezes as curling ribbons, her summer as warm glows.
const FROST = '#ffffff';
const FROST_D = '#cfe2fa';
const BREEZE = '#e4f6ff';
function flakeAt(ctx, x, y, r, rot, al = 1, col = FROST) {
  if (al <= 0.01) return;
  ctx.globalAlpha = clamp(al, 0, 1);
  ctx.strokeStyle = col;
  ctx.lineWidth = r * 0.34;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const an = rot + (i * TAU) / 6;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r);
  }
  ctx.stroke();
  ctx.fillStyle = col;
  for (let i = 0; i < 6; i++) {
    const an = rot + (i * TAU) / 6;
    ctx.beginPath();
    ctx.arc(x + Math.cos(an) * r, y + Math.sin(an) * r, r * 0.24, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function puff(ctx, x, y, r, al = 1) {
  if (r <= 0.05 || al <= 0.01) return;
  ctx.globalAlpha = clamp(al, 0, 1);
  ctx.fillStyle = FROST_D;
  ctx.beginPath();
  ctx.arc(x + r * 0.16, y + r * 0.2, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = FROST;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.9, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}
// a soft ribbon along a curve, thinning to both ends (a breeze, a crescent's edge)
function ribbonFx(ctx, pts, w, col, al) {
  if (al <= 0.01 || pts.length < 2) return;
  const L = [];
  const R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / d;
    const ny = (b[0] - a[0]) / d;
    const r = (w / 2) * Math.sin(Math.PI * Math.min(1, 0.1 + (i / (pts.length - 1)) * 0.8));
    L.push([pts[i][0] + nx * r, pts[i][1] + ny * r]);
    R.push([pts[i][0] - nx * r, pts[i][1] - ny * r]);
  }
  ctx.globalAlpha = clamp(al, 0, 1);
  ctx.fillStyle = col;
  ctx.beginPath();
  [...L, ...R.reverse()].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}
const FX = {
  // the breeze off her fan onto her face: two little curls flowing back past her cheek
  breeze: (ctx, f, { head }) => {
    const u = clamp(f.T / 0.42, 0, 1);
    for (let i = 0; i < 2; i++) {
      const pts = [];
      for (let j = 0; j <= 7; j++) pts.push([head[0] + 8 - u * 6 - j * 1.4, head[1] + 2 - i * 3 + Math.sin(j * 0.8 + f.s * 5 + i) * 0.8]);
      ribbonFx(ctx, pts, 0.9, BREEZE, Math.sin(Math.PI * u) * 0.8);
    }
  },
  // her sigh: a small round puff of cold breath, rising and fading
  sighPuff: (ctx, f, { mouth }) => {
    const u = clamp(f.T / 0.8, 0, 1);
    puff(ctx, mouth[0] + 2 + u * 3, mouth[1] - u * 6, 0.8 + u * 1.6, (1 - u) * 0.7);
    puff(ctx, mouth[0] + 4 + u * 4, mouth[1] - 2 - u * 7, 0.5 + u * 1.1, (1 - u) * 0.5);
  },
  // giggling behind her fan: three little round notes of a laugh bobbing up off it
  giggle: (ctx, f, { head }) => {
    for (let i = 0; i < 3; i++) {
      const k = clamp((f.T - i * 0.22) / 0.5, 0, 1);
      if (k <= 0 || k >= 1) continue;
      const x = head[0] + 10 + i * 2.6 + Math.sin(k * 6 + i) * 1;
      const y = head[1] - 2 - k * 7;
      ctx.globalAlpha = Math.sin(Math.PI * k) * 0.9;
      ctx.fillStyle = '#ffb6c8';
      ctx.beginPath();
      ctx.arc(x, y, 0.9, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x - 0.3, y - 0.3, 0.3, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  // basking: a warm round glow over her face, its soft rays turning slowly (a sun that isn't there)
  bask: (ctx, f, { head }) => {
    const u = clamp(f.T / 0.4, 0, 1) * clamp((1.9 - f.T) / 0.3, 0, 1);
    const g = ctx.createRadialGradient(head[0] + 4, head[1] - 16, 0, head[0] + 4, head[1] - 16, 16);
    g.addColorStop(0, 'rgba(255,214,140,0.5)');
    g.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.globalAlpha = u;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(head[0] + 4, head[1] - 16, 16, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const an = f.T * 0.6 + (i * TAU) / 6;
      ribbonFx(ctx, [[head[0] + 4 + Math.cos(an) * 5, head[1] - 16 + Math.sin(an) * 5], [head[0] + 4 + Math.cos(an) * 8, head[1] - 16 + Math.sin(an) * 8]], 1.4, '#ffe2a0', u * 0.7);
    }
    ctx.globalAlpha = 1;
  },
  // the gust that spoils it: a handful of snow blowing across her
  gust: (ctx, f, { head }) => {
    const u = clamp(f.T / 0.6, 0, 1);
    for (let i = 0; i < 6; i++) {
      const x = head[0] + 22 - u * 40 - i * 3;
      const y = head[1] - 6 + i * 3 + Math.sin(u * 8 + i) * 1.4;
      puff(ctx, x, y, 0.9 + (i % 2) * 0.4, Math.sin(Math.PI * u) * 0.9);
    }
    const pts = [];
    for (let j = 0; j <= 9; j++) pts.push([head[0] + 20 - u * 30 - j * 2.2, head[1] + 2 + Math.sin(j * 0.7) * 1.2]);
    ribbonFx(ctx, pts, 1.2, BREEZE, Math.sin(Math.PI * u) * 0.8);
  },
  // Frost Fan's crescent: a soft white crescent of frost flying off the fan's edge at you, flakes shedding from it
  frostArc: (ctx, f, { body }) => {
    const u = clamp(f.T / 0.62, 0, 1);
    const cx = body[0] + 8 + u * 34;
    const cy = body[1] - 4;
    const r = 9 + u * 4;
    const al = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85;
    const outer = [];
    const inner = [];
    for (let i = 0; i <= 14; i++) {
      const an = -1.15 + (i / 14) * 2.3;
      const w = Math.sin(Math.PI * (i / 14));
      outer.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r]);
      inner.push([cx + Math.cos(an) * (r - 3.4 * w) - 2.2 * w, cy + Math.sin(an) * (r - 3.4 * w)]);
    }
    ctx.globalAlpha = clamp(al, 0, 1) * 0.85;
    const g = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
    g.addColorStop(0, 'rgba(207,226,250,0.2)');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.beginPath();
    [...outer, ...inner.reverse()].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 5; i++) {
      const k = clamp(u * 1.4 - i * 0.12, 0, 1);
      flakeAt(ctx, cx - 6 - i * 3 - k * 6, cy - 8 + i * 4 + k * 4, 0.9 + (i % 2) * 0.4, k * 5 + i, (1 - k) * 0.9);
    }
  },
  // Cold Shoulder's burst where her shoulder lands: a round ring of frost and flakes thrown out
  chill: (ctx, f, { body }) => {
    const u = clamp(f.T / 0.6, 0, 1);
    const x = body[0] + 12;
    const y = body[1] - 12;
    ctx.globalAlpha = (1 - u) * 0.85;
    ctx.strokeStyle = FROST;
    ctx.lineWidth = 1.6 * (1 - u) + 0.3;
    ctx.beginPath();
    ctx.arc(x, y, 2 + u * 9, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;
    puff(ctx, x, y, 2.6 * (1 - u), (1 - u) * 0.9);
    for (let i = 0; i < 5; i++) {
      const an = -1.2 + i * 0.6;
      flakeAt(ctx, x + Math.cos(an) * (3 + u * 11), y + Math.sin(an) * (3 + u * 9), 1.2, u * 4 + i, 1 - u);
    }
  },
  // brushing the frost off her shoulder: a few flakes falling off it
  brush: (ctx, f, { body }) => {
    const u = clamp(f.T / 0.52, 0, 1);
    for (let i = 0; i < 4; i++) {
      const k = clamp(u * 1.3 - i * 0.1, 0, 1);
      flakeAt(ctx, body[0] + 5 + i * 1.4, body[1] - 14 + k * 14, 0.8, k * 4 + i, (1 - k) * 0.9);
    }
  },
  // her hairpin, thrown: it spins away out in front of her and curves back round to her hand (T 0 .. 0.62), a frost
  // trail behind it
  pin: (ctx, f, { body, catchAt }) => {
    const u = clamp(f.T / 0.62, 0, 1);
    const out = Math.sin(Math.PI * u);
    const x = body[0] + 6 + out * 40;
    const y = body[1] - 14 - Math.sin(TAU * u) * 6 + (catchAt ? (catchAt[1] - body[1] + 14) * u * u : 0);
    for (let i = 1; i <= 5; i++) {
      const v = clamp(u - i * 0.03, 0, 1);
      const o2 = Math.sin(Math.PI * v);
      puff(ctx, body[0] + 6 + o2 * 40, body[1] - 14 - Math.sin(TAU * v) * 6, 1 - i * 0.14, (1 - i * 0.18) * 0.6);
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(f.T * 26);
    ctx.fillStyle = '#d8f2ff';
    ctx.strokeStyle = '#6e9ed6';
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.moveTo(-4, -0.6);
    ctx.quadraticCurveTo(0, -0.9, 4, 0);
    ctx.quadraticCurveTo(0, 0.9, -4, 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff7466';
    ctx.beginPath();
    ctx.arc(-4, 0, 1.4, 0, TAU);
    ctx.fill();
    ctx.restore();
  },
  // beaten: three flakes circling her head
  stars: (ctx, f, { head }) => {
    for (let i = 0; i < 3; i++) {
      const an = f.T * 6 + (i * TAU) / 3;
      flakeAt(ctx, head[0] + Math.cos(an) * 10, head[1] - 12 + Math.sin(an) * 2.6, 1.3, an, clamp(f.T / 0.15, 0, 1));
    }
  },
  // settling in the snow: her mist spilling out either side in soft puffs
  settle: (ctx, f, { body }) => {
    const u = clamp(f.T / 0.2, 0, 1);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) puff(ctx, body[0] + s * (8 + u * 8 + i * 2.4), -1 - i * 1.2 - u * 2, 1.8 - i * 0.3, (1 - u * 0.6) * 0.9);
  },
};
export function yukiFx(ctx, a, m, at) {
  if (!m) return;
  const st = (a.mo.ykFx ??= {});
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const f of a.yk?.fx ?? []) FX[f.k]?.(ctx, f, { a, st, ...at });
  ctx.restore();
}
