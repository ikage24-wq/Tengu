// The Glass Snail's acts (2026-12-12): its crawl, its idle, its attacks, its flinches and its fall, every one its own,
// made from scratch on its copy of the shell base (snailbase.js calls `glassPose` through its dress for every channel).
//
// Every key below is an OFFSET from its rest pose (REST): {} is the rest itself; a key that leaves a channel out keeps
// it where the key before had it (lamiakit/anim.js track). Channels (snailbase.js CH):
//   x hop lift px · crouch 0..1 · neck -1..1 (its head reaching) · nAng deg (its column leaning, - forward) · head deg
//   (+ nods down) · stalk (- draws them in) · stalkA deg (+ leaning back) · droop · stretch (its foot reaching, - bunched)
//   · lean deg (its shell) · hide peek 0..1 (in its shell, peeking out) · roll deg
//   its gear (gear.js): nHx nHy its near hand · plant (squeegee on the glass 1, held free 0) · pole deg (the blade
//   from its hand, held free: 0 straight down, + forward) · bladeX px (planted, the blade along the glass) · fHx fHy its
//   far hand · tip deg (its bucket tipped forward) · wind (on its scarf)
// What it sets for its painters: a.gsFace, a.gsBlink, a.gsFx [{ k, T }], a.gsGlide (ripples), a.gsTrail (its rainbow
// trail), a.gsSlick (its slick ahead), a.gsBusy, a.gsStalkCalm.
//
// Gameplay note for the swap: its slick slows the hero on the glass (a slow, never a stun). Nothing in world code lets
// a monster slow the hero yet; that hook lives outside this folder (world/mobs.js, combat), so it is left for the swap.
import { track, beatAt, sm, hash } from '../mobs/movekit.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sstep = (u) => sm(u);

export const REST = {
  x: 0, hop: 0, lift: 0, pitch: 0, crouch: 0, roll: 0, hide: 0, peek: 0, down: 0, splay: 0, free: 0, neck: 0, nAng: 0, head: 0, jaw: 0,
  stalk: 1, stalkA: 0, droop: 0, stretch: 0, lean: 0, flipN: 0, tail: 0,
  nHx: 0, nHy: 0, pole: 6, plant: 1, bladeX: 0, fHx: 0, fHy: 0, tip: 0, wind: 0.5,
};
const ZERO = Object.fromEntries(Object.keys(REST).map((k) => [k, 0]));
// (keys as offsets on top of what's there, eased in by w)
function addKeys(out, keys, T, w) {
  if (w <= 0) return;
  const P = track(keys, T, ZERO);
  for (const [k, v] of Object.entries(P)) out[k] = (out[k] ?? 0) + v * w;
}

// ---------- its crawl ----------
// A snail's crawl: waves run along its foot, its front lip pushing out and its tail catching up, so it surges a little
// each wave; its column leaning into the going, its head nodding a beat behind, its stalks swept back and bobbing, its
// squeegee pushed along the glass ahead of it, its bucket swinging, its scarf streaming. Its phase comes from the
// distance covered (never time x speed), so nothing slides.
const WAVE = 13;
function crawl(out, a, c, W) {
  const st = c.st;
  st.gsU = ((st.gsU ?? 0) + (c.moved + c.glided) / WAVE) % 1;
  const p = st.gsU * TAU;
  const s = Math.sin(p);
  out.stretch += (0.14 + 0.15 * s) * W;
  out.x += -1.1 * s * W;
  out.nAng += (-6 - 2.2 * Math.sin(p - 0.5)) * W;
  out.head += (3 + 2.4 * Math.sin(p - 1.3)) * W;
  out.neck += (0.12 + 0.06 * s) * W;
  out.lift += 0.22 * Math.max(0, Math.sin(p - 0.3)) * W;
  out.stalkA += (12 + 3 * Math.sin(p - 2)) * W;
  out.lean += 1.2 * Math.sin(p - 0.8) * W;
  // (the squeegee: pushed out ahead along the glass and drawn back, a stroke each wave)
  out.bladeX += (4 + 3.2 * Math.sin(p + 0.5)) * W;
  out.nHx += (1.2 + 1.4 * Math.sin(p + 0.5)) * W;
  out.fHy += 0.4 * Math.sin(p - 1) * W;
  out.wind += 0.8 * W;
}

// ---------- its idle ----------
// A loop on a clock that runs only while it stands at ease (carried, so it never jumps): it wipes a spot on the
// glass, leans down and breathes on it, wipes it again, and admires its reflection in it, sparkling; then a gust comes:
// a worried glance up, blown back, it ducks into its glass shell (seen curled up inside), peeks out, and pops back out.
const LOOP = 15;
const IDLE = [
  [0, {}],
  [0.8, {}],
  // (a look down at its spot, squeegee on it)
  [1.3, { nAng: -5, head: 10, stalkA: -6, bladeX: 5, nHx: 2.2 }],
  // (wipe, wipe: drawn back toward it, pushed out)
  [1.65, { bladeX: -3, nHx: -2, nAng: -3, lift: 0.15 }],
  [2.0, { bladeX: 7, nHx: 3, nAng: -6, lift: 0 }],
  [2.35, { bladeX: -3, nHx: -2, nAng: -3 }],
  [2.7, { bladeX: 7, nHx: 3, nAng: -6 }, 'h'],
  // (and down close: a big breath out on the glass, the squeegee drawn aside)
  [3.3, { nAng: -15, head: 16, neck: -0.25, crouch: 0.5, stretch: 0.1, bladeX: -3.5, nHx: -2, stalkA: -10 }, 'h'],
  [3.55, { nAng: -17, head: 18, crouch: 0.6, lift: -0.2 }],
  [4.3, { nAng: -16, head: 17, crouch: 0.55, lift: 0 }, 'h'],
  // (wiped again, quick little strokes)
  [4.7, { nAng: -7, head: 11, neck: 0, crouch: 0.15, bladeX: 5, nHx: 2.2, stalkA: -6 }],
  [4.95, { bladeX: 0.5, nHx: 0 }],
  [5.2, { bladeX: 5, nHx: 2.2 }],
  [5.45, { bladeX: 0.5, nHx: 0 }],
  [5.7, { bladeX: 5, nHx: 2.2 }, 'h'],
  // (leaning in to look at itself in the shine, delighted: a little wiggle)
  [6.2, { nAng: -9, head: 4, crouch: 0, stalkA: -12, bladeX: 1, nHx: 0.4 }, 'o'],
  [6.5, { lift: 0.5, nAng: -8 }],
  [6.75, { lift: 0, nAng: -10 }],
  [7.0, { lift: 0.5, nAng: -8 }],
  [7.25, { lift: 0, nAng: -9 }, 'h'],
  // (upright, proud of its work)
  [7.9, { nAng: 4, head: -4, stalkA: -4, bladeX: 0, nHx: 0, neck: 0.1 }, 'o'],
  [8.6, {}],
  [9.4, {}],
  // (a worried glance up at the sky)
  [9.8, { head: -9, nAng: 3, stalkA: -10, neck: 0.1 }, 'o'],
  [10.3, { head: -10, nAng: 4, stalkA: 4, wind: 0.8 }, 'h'],
  // (the gust hits: blown back, eyes wide, stalks swept back)
  [10.55, { head: -4, nAng: 12, stalkA: 34, wind: 2.4, stretch: -0.2, crouch: 0.2, nHx: -1.5, fHx: -1 }, 'o'],
  // (and in it goes, quick, into its glass shell)
  [10.95, { hide: 1, stalk: -1, stalkA: 0, nAng: 0, head: 0, crouch: 0.3, stretch: 0, wind: 2.6 }],
  [12.3, { hide: 1, stalk: -1, wind: 1.6 }, 'h'],
  // (a peek out: is it over?)
  [12.7, { hide: 1, peek: 0.7, stalk: -0.5, wind: 0.6 }, 'o'],
  [13.2, { hide: 1, peek: 0.7, stalk: -0.45, head: -3 }, 'h'],
  // (out it pops, with a little shake)
  [13.55, { hide: 0, peek: 0, stalk: 0, crouch: 0, head: 0, lift: 0.4, wind: 0.5 }, 'o'],
  [13.8, { head: 4, nAng: -2, lift: 0 }],
  [14.0, { head: -3, nAng: 2 }],
  [14.3, {}],
  [LOOP, {}],
];
const IDLE_BEATS = [
  [0, { face: 'calm' }], [1.25, { face: 'focus' }], [3.35, { face: 'huff' }], [4.35, { face: 'calm' }], [4.6, { face: 'focus' }],
  [6.1, { face: 'happy' }], [7.75, { face: 'proud' }], [8.6, { face: 'calm' }], [9.75, { face: 'up' }], [10.5, { face: 'wide' }],
  [10.75, { face: 'scared' }], [12.6, { face: 'wide' }], [13.5, { face: 'happy' }], [14.3, { face: 'calm' }],
];
const IDLE_FX = [['fog', 3.55, 1.0], ['shine', 6.05, 1.5], ['gust', 10.2, 2.4]];

// ---------- its attacks ----------
// keys from the wind-up (t < 0) to the hit (0) and the recovery; antic: seconds of wind-up its keys have.
const ATTACKS = {
  // a big low sweep of its squeegee along the glass: drawn right back behind it, then swept forward and flicked up
  squeegeeSwipe: {
    antic: 0.5,
    keys: [
      [-0.5, {}],
      [-0.28, { plant: -1, pole: -100, nHx: -4.5, nHy: 1.4, nAng: 9, head: -5, stalkA: 10, stretch: -0.3, crouch: 0.25, fHx: 1.2 }, 'o'],
      [-0.06, { plant: -1, pole: -112, nHx: -5.2, nHy: 1.8, nAng: 11, head: -6, stretch: -0.35, crouch: 0.3 }],
      [0.04, { pole: 64, nHx: 6.4, nHy: -1.2, nAng: -12, head: 7, stalkA: 18, stretch: 0.55, crouch: 0, x: 2.4, fHx: -1.6 }, 'o'],
      [0.14, { pole: 82, nHx: 6.8, nHy: -2.2, nAng: -13, head: 6 }],
      [0.4, { pole: 70, nHx: 5.6, nHy: -1.6, nAng: -9, head: 5, stretch: 0.4, x: 2 }, 'h'],
      [0.62, { pole: 20, nHx: 1.5, nHy: 0, nAng: -2, stretch: 0.1, x: 0.6, plant: -0.4 }],
      [0.85, {}],
    ],
    beats: [[-0.5, { face: 'determined' }], [-0.05, { face: 'effort' }], [0.3, { face: 'determined' }], [0.6, { face: 'proud' }]],
    fx: [['swipe', -0.05, 0.45]],
  },
  // its bucket swung back behind it and flung forward over its shoulder: a splash of soapy water ahead
  bucketSplash: {
    antic: 0.6,
    keys: [
      [-0.6, {}],
      [-0.34, { fHx: -4, fHy: 1, tip: -34, nAng: 7, head: -4, stretch: -0.2, crouch: 0.3, stalkA: 8, nHx: -0.8 }, 'o'],
      [-0.08, { fHx: -5, fHy: 1.4, tip: -44, nAng: 9, crouch: 0.4 }],
      [0.03, { fHx: 16.5, fHy: -6.4, tip: 118, nAng: -12, head: 5, stretch: 0.4, crouch: 0, stalkA: 16, x: 1.6 }, 'o'],
      [0.32, { fHx: 15.6, fHy: -5.6, tip: 126, nAng: -10, head: 6 }, 'h'],
      [0.55, { fHx: 6, fHy: -1.2, tip: 40, nAng: -3, stretch: 0.1, x: 0.4 }],
      [0.9, {}],
    ],
    beats: [[-0.6, { face: 'determined' }], [-0.06, { face: 'effort' }], [0.3, { face: 'happy' }], [0.7, { face: 'calm' }]],
    fx: [['splash', 0.0, 0.7]],
  },
  // it bunches up, spreads a shining slick out ahead of it and glides along it fast, stalks streaming back, then
  // brakes, rocking forward, and inches back to its spot
  slickSlide: {
    antic: 0.5,
    keys: [
      [-0.5, {}],
      [-0.28, { crouch: 0.5, stretch: -0.45, nAng: 6, head: 4, stalkA: 14, plant: -1, pole: -40, nHx: -2, nHy: -2.4 }, 'o'],
      [-0.04, { crouch: 0.6, stretch: -0.5, nAng: 7, head: 5 }],
      [0.04, { crouch: -0.2, stretch: 0.95, x: 6, nAng: -10, head: -5, stalkA: 30, lift: 0.5, wind: 1.9, pole: -60, nHx: -2.8 }, 'o'],
      [0.36, { stretch: 0.75, x: 11, nAng: -8, head: -3, stalkA: 26, lift: 0.3 }, 'h'],
      [0.52, { stretch: 0.15, x: 12.5, nAng: -15, head: 9, stalkA: 6, lift: 0, crouch: 0.1, wind: 0.6 }, 'o'],
      [0.75, { stretch: 0.25, x: 9, nAng: -4, head: 3, stalkA: 10, crouch: 0, pole: -10 }],
      [1.2, {}],
    ],
    beats: [[-0.5, { face: 'determined' }], [0.02, { face: 'happy' }], [0.5, { face: 'wide' }], [0.72, { face: 'proud' }], [1.05, { face: 'calm' }]],
    fx: [],
    glide: [0, 0.56],
    slick: -0.06,
  },
};
export const POOL = ['squeegeeSwipe', 'bucketSplash', 'slickSlide'];
export const MOVES = POOL;
const keysEnd = (A) => A.keys[A.keys.length - 1][0];

// ---------- its flinches and its fall ----------
// (two flinches, taken in turn: knocked back, its squeegee and bucket flung up out of the way; or ducked half into its
// shell, eyes squeezed shut)
const HURT = [
  {
    keys: [
      [0, {}],
      [0.07, { x: -2.6, nAng: 13, head: -8, stalkA: 30, stalk: -0.3, stretch: -0.3, pole: -24, nHx: -2, nHy: -1.4, tip: -22, fHx: -1.5 }, 'o'],
      [0.5, {}],
    ],
    beats: [[0, { face: 'hurt' }], [0.36, { face: 'calm' }]],
  },
  {
    keys: [
      [0, {}],
      [0.08, { hide: 0.45, stalk: -0.6, crouch: 0.5, nAng: 4, head: 8, stretch: -0.25, nHx: -1, tip: -10 }, 'o'],
      [0.5, {}],
    ],
    beats: [[0, { face: 'scared' }], [0.4, { face: 'calm' }]],
  },
];
const HURT_LEN = 0.5;
// (beaten: a start, then it wilts forward onto the glass, its stalks drooping, its squeegee laid down and its bucket
// tipped over, dizzy)
const FALL = {
  keys: [
    [0, {}],
    [0.12, { nAng: 12, head: -9, stalkA: 24, stretch: -0.2 }, 'o'],
    [0.6, { nAng: -58, head: 26, neck: -0.45, crouch: 0.9, stretch: 0.35, stalk: -0.25, droop: 1, plant: -1, pole: 88, nHx: 3, nHy: 5.4, fHx: 1, fHy: 3.4, tip: 95, wind: -0.3 }, 'o'],
    [1.6, { nAng: -60, head: 27, neck: -0.45, crouch: 0.95, stretch: 0.35, stalk: -0.25, droop: 1, plant: -1, pole: 88, nHx: 3, nHy: 5.4, fHx: 1, fHy: 3.4, tip: 95, wind: -0.3 }, 'h'],
  ],
  beats: [[0, { face: 'hurt' }], [0.45, { face: 'dizzy' }]],
};

// ---------- this frame ----------
// c: { st, t, dt, moved, glided } from the rig; returns every channel.
export function glassPose(m, a, c) {
  const S = (a.mo.gsM ??= {});
  const dt = clamp(c.dt ?? 0, 0, 0.05);
  const t = c.t;
  const out = { ...REST };
  const W = clamp(a.walkW ?? 0, 0, 1);
  const fx = [];
  let face = 'calm';
  let busy = 0;
  // breathing, always
  const br = Math.sin(t * 1.9);
  out.lift += 0.14 * br;
  out.head += 0.5 * Math.sin(t * 1.9 - 0.6);
  // the crawl
  if (W > 0) crawl(out, a, c, W);
  // the idle loop: its clock runs only while it stands at ease
  const calm = (1 - W) * (a.calm ?? 1) * (1 - (a.turnF ?? 0)) * (m.hp > 0 ? 1 : 0);
  S.clock = (S.clock ?? 0) + dt * calm * (S.held || S.inAtk ? 0 : 1);
  const L = S.clock % LOOP;
  const iw = sm(calm / 0.6) * (1 - (S.actW ?? 0));
  addKeys(out, IDLE, L, iw);
  if (iw > 0.5) face = beatAt(IDLE_BEATS, L).face ?? face;
  for (const [k, t0, dur] of IDLE_FX) if (L >= t0 && L < t0 + dur && iw > 0.05) fx.push({ k, T: L - t0, w: iw });
  // (its stalks held still on the job, eased in and out, never switched)
  a.gsStalkCalm = iw * sstep((L - 0.6) / 0.6) * sstep((8.9 - L) / 0.7);
  // a nap: tucked away in its shell, curled up asleep inside the glass (eased in and out)
  const napping = m.hp > 0 && m.habit?.kind === 'nap' && (m.habit.until ?? 0) > (a.now ?? 0);
  S.nap = clamp((S.nap ?? 0) + (napping ? dt / 0.5 : -dt / 0.4), 0, 1);
  if (S.nap > 0) {
    const w = sm(S.nap);
    for (const [k, v] of Object.entries({ hide: 1, stalk: -1, crouch: 0.3, wind: -0.3 })) out[k] = out[k] + (REST[k] + v - out[k]) * w;
    for (const k of ['nAng', 'head', 'stalkA', 'bladeX', 'nHx', 'stretch']) out[k] *= 1 - w;
    if (w > 0.5) face = 'scared';
  }
  a.gsNap = S.nap;
  // an act on top: beaten, a flinch, an attack
  let act = null;
  if (m.hp <= 0) {
    S.deadAt ??= a.now ?? 0;
    const T = (a.now ?? 0) - S.deadAt;
    act = { keys: FALL.keys, beats: FALL.beats, T, w: sm(T / 0.06) };
    S.held = { keys: FALL.keys, T, w: act.w, beats: FALL.beats };
    S.fade = 1;
  } else {
    S.deadAt = undefined;
    const ha = a.hurtAgo ?? 9;
    if (ha < HURT_LEN) {
      if (S.hurtSeen == null || ha < S.hurtSeen) S.hurtN = (S.hurtN ?? -1) + 1;
      S.hurtSeen = ha;
      const H = HURT[S.hurtN % HURT.length];
      act = { keys: H.keys, beats: H.beats, T: ha, w: sm(ha / 0.04) * (1 - sm((ha - (HURT_LEN - 0.15)) / 0.15)) };
    } else S.hurtSeen = null;
  }
  if (!act) {
    const k = attackOn(S, a, m.atkTest ? { ...m, move: m.atkTest } : m);
    if (k) {
      const A = k.A;
      const T = k.T;
      const w = sm((T - k.keys[0][0]) / 0.12) * (1 - sm((T - (keysEnd(A) - 0.25)) / 0.25));
      act = { keys: k.keys, beats: A.beats, T, w };
      for (const [n, t0, dur] of A.fx) if (T >= t0 && T < t0 + dur) fx.push({ k: n, T: T - t0 });
      if (A.glide) a.gsGlide = T >= A.glide[0] && T < A.glide[1] ? 1 : 0;
      a.gsSlick = A.slick != null && T >= A.slick ? { T: T - A.slick } : null;
      S.held = { keys: k.keys, T, w, beats: A.beats };
      S.fade = 1;
    }
  }
  if (!act && S.held) {
    // (one broken off: let go of over a third of a second, never snapping)
    S.fade = Math.max(0, (S.fade ?? 0) - dt / 0.35);
    if (S.fade > 0) act = { ...S.held, w: S.held.w * sm(S.fade), tail: true };
    else S.held = null;
  }
  if (!act || act.tail) {
    a.gsGlide = 0;
    if (!act) a.gsSlick = null;
  }
  if (act) {
    // (its idle steps aside while it acts, and comes back in after)
    addKeys(out, act.keys, act.T, act.w);
    busy = act.w;
    if (act.w > 0.4) face = beatAt(act.beats, act.T).face ?? face;
  }
  S.actW = Math.max(busy, Math.max(0, (S.actW ?? 0) - dt / 0.4));
  // a blink now and then (never while its eyes are shut for a face)
  S.blinkAt ??= t + 2 + hash(m.uid ?? 0) * 2;
  if (t > S.blinkAt + 0.13) S.blinkAt = t + 2.6 + hash(t) * 2.8;
  a.gsBlink = t >= S.blinkAt && t < S.blinkAt + 0.13;
  // (the studio's faces sheet shows any of them on `faceTest`)
  a.gsFace = typeof m.faceTest === 'string' ? m.faceTest : face;
  a.gsFx = fx;
  a.gsBusy = busy > 0.05;
  a.gsTrail = Math.max(W, a.gsGlide ?? 0);
  a.gsGlide = Math.max(W, a.gsGlide ?? 0);
  // (its own drift on the glass, for the trail's shimmer)
  c.st.gsWorldX = (c.st.gsWorldX ?? 0) + c.moved + c.glided;
  return out;
}

// Its attack now, on the game's own wind-up and strike: { A, keys, T } or null. A field strike (no wind-up) has its
// wind-up squeezed into `lead` seconds, every key kept.
function attackOn(S, a, m) {
  const ph = a.ph ?? { antic: 0, since: -1 };
  if (!(ph.antic > 0 || ph.since >= 0)) {
    S.inAtk = false;
    return null;
  }
  const fresh = ph.since < 0 && ph.antic > 0 && (S.atkSince ?? -1) >= 0;
  S.atkSince = ph.since;
  if (!S.inAtk || fresh) {
    S.atkN = (S.atkN ?? (m?.uid ?? 0)) + 1;
    S.atk = ATTACKS[m?.move] ? m.move : POOL[S.atkN % POOL.length];
    S.wound = ph.antic > 0 && ph.since < 0;
  }
  S.inAtk = true;
  const A = ATTACKS[S.atk];
  const lead = 0.18;
  const total = Math.max(0.2, m?.def?.fight?.windup ?? 0.5);
  const T = ph.since >= 0 ? ph.since - (S.wound ? 0 : lead) : (m?.windup ?? 0) > 0 ? -clamp(m.windup / total, 0, 1) * A.antic : -(1 - ph.antic) * A.antic;
  if (T > keysEnd(A)) return null;
  const keys = S.wound ? A.keys : (A.fieldKeys ??= A.keys.map(([kt, p, hh]) => [kt < 0 ? (kt * lead) / A.antic : kt, p, hh]));
  return { A, keys, T };
}
