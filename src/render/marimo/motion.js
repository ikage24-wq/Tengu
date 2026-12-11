// The Marimo's motion (2026-12-12, the player: "Yes, do its moves"): its walk, its roll, its idle act, its moves and
// their effects, all its own (the base copy only carries the plumbing: springs, poses blended from keys, the moves
// picked in turn). Units: the rig's px, the drawing facing right, x forward, y down, the ground at 0.
// What the real thing always does, checked against every frame:
//   1. a heavy soft ball on tiny feet: the ball rides nearly level, its little feet patter under it; it never squashes
//   2. a rolling ball turns by exactly the ground it covers (angle = distance / radius), so it never skids
//   3. tucking in is quick and firm (feet and arms drawn into the moss), unfolding is slower, a little wobble after
//   4. a marimo floats on its own bubbles: up slowly, a soft bob, down slowly, landing soft
//   5. water falls straight down off it and splats; bubbles rise, wobble, and pop
//   - Walk: short calm steps, the ball rocking a touch from foot to foot, leaves trailing on their springs.
//   - Down the round hill it tucks in and rolls (the slope it stands on, m.yAt).
//   - Idle: it sits at the pond's edge, puffs its cheeks, blows a bubble, watches it rise to the glass, and is pleased
//     when it pops; now and then so pleased it floats up off the ground on its bubbles. Out of the pond it's wet and
//     drips, drying over a while; Splash shakes it dry.
//   - Moves: Roll Charge (tucks, rocks back, rolls into you, bounces off and rolls home, unfolds with a wobble),
//     Bubble Pop (cheeks puffed, a cluster of bubbles blown at you that pop on you), Splash (shakes like a wet dog,
//     water flung off all round). A hit: tucked into a ball for a moment, rolled back a little.
import { frontPose } from '../mobs/turnkit.js';
import { footShadow } from '../pixel.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;
const frac = (v) => v - Math.floor(v);
const sstep = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
// (in over a..b, held, out over c..d)
const hold = (t, a, b, c, d) => (t < a || t > d ? 0 : t < b ? sstep((t - a) / (b - a)) : t < c ? 1 : 1 - sstep((t - c) / (d - c)));
const hash = (n) => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const RB = 10; // (its ball's radius)

// ---------- Its walk: short calm steps under a ball that rides nearly level ----------
// A foot at phase u: planted (moving back under it as far as the body goes forward, flat, the heel lifting a touch at
// the end), then lifted through, the toe up a little, landing ahead.
const DUTY = 0.58;
export function step(u, ph, reach) {
  const q = frac(u + ph);
  if (q < DUTY) {
    const k = q / DUTY;
    return { dx: reach * (1 - 2 * k), lift: 0, ang: -0.18 * sstep((k - 0.78) / 0.22) };
  }
  const k = (q - DUTY) / (1 - DUTY);
  return { dx: -reach + 2 * reach * sstep(k), lift: 1.05 * Math.sin(Math.PI * k), ang: 0.22 * Math.sin(Math.PI * k) };
}
// The ball: lowest just after each foot lands (the weight taken), a touch of rock toward the planted foot.
export function sway(u, w) {
  return { bob: w * 0.32 * (0.5 - 0.5 * Math.cos(TAU * 2 * (u - 0.1))), rock: w * 2.2 * Math.sin(TAU * (u - 0.1)) };
}

// ---------- Its moves (x, hop, lift, float in px; angles in degrees; lean + tipped forward; arms 0 hanging, 90
// straight out in front; ball 0..1 tucked in; shake 0..1 shaking like a wet dog). `faces`: its face from a time on;
// `face`: during the wind-up. Effects by name, drawn in fx(). ----------
export const MARIMO_MOVES = {
  // Roll Charge: tucks into a ball and rocks back, rolls into you, bounces off, rolls home, unfolds with a wobble.
  rollcharge: {
    anticT: 0.5,
    face: 'set',
    keys: [
      [0, { ball: 1, x: -3, crouch: 0.2, droop: 1, armN: 10, armF: 10 }],
      [0.12, { ball: 1, x: 5, droop: 1, armN: 10, armF: 10 }, 'in'],
      [0.24, { ball: 1, x: 14, droop: 1, armN: 10, armF: 10 }, 'out'],
      [0.36, { ball: 1, x: 11, hop: 2.6, droop: 1, armN: 10, armF: 10 }, 'out'],
      [0.48, { ball: 1, x: 9, hop: 0, droop: 1, armN: 10, armF: 10 }, 'in'],
      [0.78, { ball: 1, x: 2, droop: 0.8, armN: 10, armF: 10 }, 'io'],
      [0.98, { ball: 0, x: 0, wiggle: 0.25, lean: -4, droop: 0.3, armN: 50, armF: 45 }, 'io'],
      [1.3, {}, 'io'],
    ],
    faces: [[0, 'shout'], [0.36, 'hurt'], [0.5, 'set'], [0.9, 'dizzy'], [1.12, 'content']],
    fx: { dust: [0.02, 0.48], swoosh: [0.06, 0.3], boing: 0.25 },
  },
  // Bubble Pop: cheeks puffed, it leans back and fills up, then blows a cluster of bubbles that float at you and pop.
  bubblepop: {
    anticT: 0.45,
    face: 'puff',
    keys: [
      [0, { lean: -9, bend: -5, crouch: 0.3, armN: 60, armF: 50, spread: 0.6 }],
      [0.08, { lean: 10, bend: 6, x: 1.4, crouch: 0, armN: 30, armF: 26, spread: 0 }, 'out'],
      [0.28, { lean: 7, bend: 3, x: 1.2, armN: 26, armF: 24 }, 'io'],
      [0.62, { lean: 2, x: 0.4, armN: 40, armF: 34, spread: 0.4 }, 'io'],
      [0.95, {}, 'io'],
    ],
    faces: [[0, 'blow'], [0.42, 'curious'], [0.58, 'pleased'], [0.9, 'content']],
    fx: { bubbles: [0.06, 0.55] },
  },
  // Splash: crouches, then shakes like a wet dog (twisting to and fro, faster than it can show its face), the water
  // flung off all round, and settles dry and a little fluffed.
  splash: {
    anticT: 0.4,
    face: 'set',
    keys: [
      [0, { crouch: 0.45, bend: -6, armN: 12, armF: 12, droop: 0.4 }],
      [0.04, { crouch: 0.1, shake: 1, armN: 70, armF: 64, droop: 0, spread: 0.8 }, 'out'],
      [0.52, { crouch: 0.1, shake: 1, armN: 64, armF: 60, spread: 0.8 }, 'io'],
      [0.66, { shake: 0, lean: -3, armN: 40, armF: 36, spread: 0.3, lift: 0.6 }, 'io'],
      [0.95, {}, 'io'],
    ],
    faces: [[0, 'shake'], [0.62, 'pleased'], [0.9, 'content']],
    fx: { spray: [0.04, 0.56] },
  },
  // A hit: tucked into a ball at once, rolled back a little, unfolding with a wobble.
  hurt: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.1, { ball: 1, x: -2.6, droop: 1, armN: 10, armF: 10 }, 'out'],
      [0.3, { ball: 1, x: -2.2, droop: 1, armN: 10, armF: 10 }, 'io'],
      [0.52, { ball: 0, x: -0.8, wiggle: 0.2, droop: 0.3, armN: 40, armF: 36 }, 'io'],
      [0.75, {}, 'io'],
    ],
    faces: [[0, 'hurt'], [0.46, 'worried'], [0.7, 'content']],
  },
  // Gloating: so pleased it floats up off the ground on its bubbles, arms up, and settles back.
  cheer: {
    anticT: 0.1,
    keys: [
      [0, { crouch: 0.3 }],
      [0.3, { float: 5, tuck: 0.4, armN: 120, armF: 110, spread: 1, lean: -3 }, 'out'],
      [0.75, { float: 4.4, tuck: 0.4, armN: 110, armF: 104, spread: 0.8, lean: -2 }, 'io'],
      [1.15, { float: 0, crouch: 0.15, tuck: 0, spread: 0.3 }, 'in'],
      [1.35, {}, 'io'],
    ],
    faces: [[0, 'happy']],
    bubbly: true,
  },
};
const lengthOf = (mv) => mv.keys[mv.keys.length - 1][0];

// ---------- Its pose ----------
const FRONT = { lean: 0, bend: 0, armN: 24, armF: 24, crown: 0, look: 0, wiggle: 0 };
export function pose(m, a, K) {
  const { CH, moveNow, poseAt, G } = K;
  const st = (a.mo.rig ??= {});
  const dt = clamp(a.dt ?? 0, 0, 0.05);
  const id = m.uid ?? 0;
  const t = (a.t ?? 0) + (id % 7) * 1.37;
  // its stride's phase, carried from the ground covered (never a clock times a speed)
  const odo = m.odo ?? 0;
  const d = Math.min(Math.abs(odo - (st.vgOdo ?? odo)), 20);
  st.vgOdo = odo;
  st.vgU = frac((st.vgU ?? 0) + d / G.cycle);
  a.gait = { cadence: (a.moving ? m.def?.speed ?? 0 : 0) / G.cycle, k: 1, v: dt > 0 ? d / dt : 0 };
  const w = a.walkW ?? 0;
  const calm = a.calm ?? 0;
  const br = Math.sin(t * 1.4);

  // Out of the pond: wet, drying over 45 s (Splash shakes it dry).
  st.mrWet = Math.max(0, (st.mrWet ?? 1) - dt / 45);

  // Down the round hill: tucked in, rolling (y grows downward, so going down is the slope in the way it faces)
  const ahead = a.flip ? -1 : 1;
  const slope = typeof m.yAt === 'function' ? (m.yAt(m.x + 6) - m.yAt(m.x - 6)) / 12 : 0;
  const downhill = Boolean(a.moving) && slope * ahead > 0.22 && m.hp > 0;
  st.mrDown = mix(st.mrDown ?? 0, downhill ? 1 : 0, Math.min(1, dt * 7));
  if (downhill) st.mrSpin = (st.mrSpin ?? 0) + d / RB;

  // ---- its idle act, on its own clock that runs only while it's calm ----
  st.mrIT = (st.mrIT ?? hash(id) * 9) + dt * calm;
  const L = 17 + (id % 3) * 1.5;
  const tt = st.mrIT % L;
  const cyc = Math.floor(st.mrIT / L);
  const glee = hash(cyc * 7.3 + id * 1.7) < 0.4 ? 1 : 0;
  const sitK = hold(tt, 1, 2, 12.4, 13.6) * calm;
  const puffK = hold(tt, 3, 3.5, 4.35, 4.6) * calm;
  const watch = hold(tt, 4.4, 5, 7.2, 7.7) * calm;
  const pleased = hold(tt, 7.4, 7.7, 9.6, 10.2) * calm;
  const flt = hold(tt, 7.8, 8.8, 10.2, 11.4) * calm * glee;
  const glance = hold(tt, 14.2, 14.7, 15.6, 16.1) * calm;
  st.mrIdle = { tt, calm, glee, puffK, watch, flt };
  const idle = {
    x: 0, lift: br * 0.1, hop: 0, lean: -watch * 9 + glance * 3 - puffK * 5, bend: br * 0.6 + pleased * 2 * Math.sin(t * 6) * (1 - flt), crouch: puffK * 0.15, sink: 0, sit: sitK, lie: 0,
    armN: 24 + br * 2 + puffK * 46 + flt * 96 + pleased * 14, armF: 24 + br * 2 + puffK * 22 + flt * 86 + pleased * 10, crown: -watch * 5 + glance * 3, spread: pleased * 0.4 + flt * 0.7, droop: 0, flap: 0, capTilt: 0, capDrop: 0,
    mouth: 0, look: 0, wiggle: 0, shake: 0, tuck: flt * 0.55, paddle: 0, ball: 0, float: flt * (5.5 + Math.sin(t * 2.2) * 0.5),
  };
  const walk = { ...idle, lift: 0, lean: 4, bend: 0, sit: 0, armN: 20, armF: 20, crown: -4, spread: 0, tuck: 0, float: 0, crouch: 0 };
  const base = {};
  for (const c of Object.keys(idle)) base[c] = mix(idle[c], walk[c], w);
  // rolling down the hill: tucked in, leaves pressed flat
  if (st.mrDown > 0.01) Object.assign(base, { ball: st.mrDown, droop: st.mrDown, lean: base.lean * (1 - st.mrDown), armN: mix(base.armN, 10, st.mrDown), armF: mix(base.armF, 10, st.mrDown) });
  const mood = m.cine?.mood ?? (a.mood === 'happy' ? 'happy' : null);
  if (mood === 'happy') Object.assign(base, { float: Math.max(base.float, 3 + Math.sin(t * 2.2) * 0.5), tuck: 0.4, armN: base.armN + 30, armF: base.armF + 26, spread: 0.6 });
  else if (mood === 'sad') Object.assign(base, { droop: 0.6, lean: base.lean + 5, armN: 6, armF: 6 });

  const cur = moveNow(m, a, st);
  const out = cur ? poseAt(cur.mv, cur.t, cur.antic, base) : { ...base };
  const nap = m.habit?.kind === 'nap' && (a.now ?? 0) < m.habit.until && m.hp > 0;
  const pz = nap ? 'sleep' : m.pose;
  if (pz === 'sit') Object.assign(out, { sit: 1, lean: -5 + br * 0.8, armN: 30 + br * 3, armF: 28 + br * 3 });
  else if (pz === 'sleep') {
    const sb = Math.sin(t * 0.95);
    Object.assign(out, { sit: 1, lean: -9 + sb * 1.6, bend: -2 + sb, droop: 0.6, armN: 14 + sb * 2, armF: 14 + sb * 2, shake: 0, spread: 0, float: 0 });
  }
  if (m.hp <= 0) Object.assign(out, { lie: 1, sit: 0, sink: 0, droop: 1, crown: 20, armN: 130, armF: 120, ball: 0, float: 0, hop: 0, tuck: 0, wiggle: 0, shake: 0 });
  // turning round: square to us, arms alike, feet either side (base.js)
  frontPose(out, a, FRONT, { feet: new Set() });

  // ---- what its painter reads ----
  // (a Splash shakes it dry)
  if (cur?.name === 'splash' && cur.t > 0.3) st.mrWet = Math.min(st.mrWet, 0.08);
  a.mrWet = st.mrWet;
  // (its idle act's pleasure doesn't carry into its moves)
  const still = cur ? 0 : 1;
  a.mrBubbly = Math.max(flt * still, pleased * 0.55 * still, cur?.mv.bubbly && cur.t >= 0 ? hold(cur.t, 0, 0.2, 1, 1.3) : 0, mood === 'happy' ? 0.8 : 0);
  a.mrShake = out.shake ?? 0;
  let face = 'content';
  if (cur) {
    face = cur.t < 0 ? cur.mv.face ?? 'set' : 'content';
    if (cur.t >= 0) for (const [t0, f] of cur.mv.faces ?? []) if (cur.t >= t0) face = f;
  } else if (pz === 'sleep') face = 'sleepy';
  else if (st.mrDown > 0.5) face = 'happy';
  else if (flt > 0.3 || mood === 'happy') face = 'happy';
  else if (puffK > 0.5) face = 'puff';
  else if (watch > 0.5) face = 'curious';
  else if (pleased > 0.5) face = 'pleased';
  a.mrFace = face;
  st.vgActive = Boolean(cur);
  a.vgMove = cur;
  a.vgTwirl = 0;
  a.vgPose = pz;
  a.vgDead = m.hp <= 0;
  a.vgMood = mood;
  a.vgFaceTest = m.faceTest;
  const res = {};
  for (const c of CH) res[c] = out[c] ?? 0;
  return res;
}

// ---------- Its effects: soft pastel water and bubbles, round and flowing, never spiky ----------
const WATER = { lt: '#e6fffa', base: '#a8ece0', edge: '#56ad9f', glint: '#ffffff' };
const DUST = { fill: '#f3f1e2', edge: '#d9d3b8' };
function bubbleAt(ctx, x, y, r, al) {
  if (al <= 0.01 || r <= 0.05) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = 'rgba(214,255,246,0.28)';
  ctx.fill();
  ctx.lineWidth = Math.max(0.18, r * 0.16);
  ctx.strokeStyle = 'rgba(160,230,220,0.9)';
  ctx.stroke();
  // its gleam: a crescent up on the lit side, and a tiny dot low on the other
  ctx.beginPath();
  ctx.arc(x, y, r * 0.66, -2.3, -0.9);
  ctx.lineWidth = Math.max(0.16, r * 0.2);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - r * 0.38, y + r * 0.4, r * 0.12, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}
// a bubble popping (quick, about a fifth of a second): a soft white flash where it was, its skin a ring widening and
// fading, and from a big one two round droplets thrown up and out, falling
function popAt(ctx, x, y, r, k, seed) {
  if (k < 0 || k > 1) return;
  const e = 1 - (1 - k) ** 2;
  ctx.save();
  ctx.globalAlpha *= 1 - k;
  ctx.beginPath();
  ctx.arc(x, y, r * (1 + e * 0.7), 0, TAU);
  ctx.lineWidth = Math.max(0.2, r * 0.26 * (1 - k));
  ctx.strokeStyle = 'rgba(225,255,250,0.95)';
  ctx.stroke();
  if (k < 0.4) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.2);
    g.addColorStop(0, 'rgba(255,255,255,' + 0.8 * (1 - k / 0.4) + ')');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.2, 0, TAU);
    ctx.fill();
  }
  // (droplets only from a big bubble: two, never a scatter of specks)
  const nd = r > 1.6 ? 2 : 0;
  for (let j = 0; j < nd; j++) {
    const q = -Math.PI / 2 + (j - 0.5) * 2 + seed * 0.3;
    dropAt(ctx, x + Math.cos(q) * r * (1 + e * 1.1), y + Math.sin(q) * r * (1 + e * 1.1) + e * e * 2, Math.max(0.3, r * 0.24), q + Math.PI / 2 + e * 0.8 * Math.sign(Math.cos(q)), 1);
  }
  ctx.restore();
}
// a drop of water: a soft teardrop pointing back along its way
function dropAt(ctx, x, y, r, ang, al) {
  if (al <= 0.01 || r <= 0.05) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, -r * 2.1);
  ctx.bezierCurveTo(r * 0.5, -r * 1.2, r, -r * 0.4, r, 0.1 * r);
  ctx.arc(0, 0.1 * r, r, 0, Math.PI);
  ctx.bezierCurveTo(-r, -r * 0.4, -r * 0.5, -r * 1.2, 0, -r * 2.1);
  ctx.fillStyle = WATER.base;
  ctx.fill();
  ctx.lineWidth = Math.max(0.12, r * 0.28);
  ctx.strokeStyle = WATER.edge;
  ctx.globalAlpha *= 0.7;
  ctx.stroke();
  ctx.globalAlpha /= 0.7;
  ctx.beginPath();
  ctx.arc(-r * 0.32, -r * 0.1, r * 0.3, 0, TAU);
  ctx.fillStyle = WATER.glint;
  ctx.fill();
  ctx.restore();
}
// a splat where a drop lands: a flat ring widening on the ground, two tiny droplets hopping out
function splatAt(ctx, x, k) {
  if (k < 0 || k > 1) return;
  const e = 1 - (1 - k) ** 2;
  ctx.save();
  ctx.globalAlpha *= (1 - k) * 0.9;
  ctx.beginPath();
  ctx.ellipse(x, -0.2, 0.6 + e * 1.8, 0.25 + e * 0.45, 0, 0, TAU);
  ctx.lineWidth = 0.3;
  ctx.strokeStyle = WATER.edge;
  ctx.stroke();
  for (const sd of [-1, 1]) dropAt(ctx, x + sd * e * 1.6, -0.3 - Math.sin(Math.PI * k) * 1.4, 0.3, sd * 0.6, 1);
  ctx.restore();
}
function dustAt(ctx, x, k) {
  if (k < 0 || k > 1) return;
  const e = 1 - (1 - k) ** 2;
  for (let j = 0; j < 4; j++) {
    const sd = j < 2 ? -1 : 1;
    const far = j % 2;
    const px = x + sd * (1.6 + far * 2.2) * (0.5 + e);
    const py = -0.8 - far * 0.5 - e * 1.6;
    const r = (1 + far * 0.4) * (0.6 + 0.6 * e);
    ctx.save();
    ctx.globalAlpha *= (1 - k) * 0.85;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, TAU);
    ctx.fillStyle = DUST.fill;
    ctx.fill();
    ctx.lineWidth = 0.25;
    ctx.strokeStyle = DUST.edge;
    ctx.stroke();
    ctx.restore();
  }
}
const since = (t0, t, len) => (t < t0 ? -1 : (t - t0) / len);
// (the drops hanging under its ball when it's wet, as head.js wetPiece paints them: degrees round its rim, length in
// its painting's units)
const HANGING = [[72, 4.6], [101, 6.2], [124, 3.8]];
// (each of its two drips drawn by its own calls, so the jitter probe can tell them apart)
const DRIP = [
  { tip: (...v) => dropAt(...v), fall: (...v) => dropAt(...v), splat: (...v) => splatAt(...v) },
  {
    tip: (...v) => dropAt(...v),
    fall: (...v) => dropAt(...v),
    splat: (...v) => splatAt(...v),
  },
];

// (Its shadow follows it as it rolls out to you and back: the game's own stays where it stands (render/monsters.js),
// so a second, like it, goes under the ball once it's rolled a ball's width away, and fades as it comes home.)
export function under(ctx, m, a, bk) {
  const away = Math.abs(bk.x ?? 0);
  const k = clamp((away - 2) / 6, 0, 1);
  // (the same size as the game's: render/monsters.js, its rig's width x 0.42)
  if (k > 0.01) footShadow(ctx, bk.x, 0, Math.max(8, (m.def?.w ?? 22) * 0.42 + 3), 0, k * (1 - Math.min(0.5, Math.max(0, bk.float ?? 0) / 30)));
}

export function fx(ctx, m, a, bk) {
  const st = a.mo.rig ?? {};
  const t = (a.t ?? 0) + ((m.uid ?? 0) % 7) * 1.37;
  const C = bk.bodyPt([0, -RB]);
  // (its mouth, as head.js paints its face: forward of the middle in side view, in the middle facing us)
  const mouth = bk.bodyPt([2.5 * (1 - clamp(a.turnF ?? 0, 0, 1)), -7]);
  const id = m.uid ?? 0;
  // ---- drips: while it's wet, drops gather under it, fall and splat ----
  const wet = a.mrWet ?? 0;
  if (wet > 0.2 && m.hp > 0) {
    for (let i = 0; i < 2; i++) {
      const D = DRIP[i];
      const per = 0.85 + i * 0.3;
      const k = frac(t / per + i * 0.5);
      // (each from the tip of one of the drops hanging under its ball, head.js wetPiece, always its own one: water
      // gathers at the same tips; it swells there and lets go, and the next starts gathering at once)
      const [deg, len] = HANGING[(i * 2 + id) % 3];
      const sx = a.turnSx ?? 1;
      const x = C[0] + sx * Math.cos((deg * Math.PI) / 180) * 9.75;
      const y0 = C[1] + Math.sin((deg * Math.PI) / 180) * 9.75 + len * 0.25 + 0.4;
      const al = clamp((wet - 0.2) / 0.3, 0, 1);
      const grow = k < 0.32 ? 0.42 + 0.3 * sstep(k / 0.32) : 0.12 + 0.3 * sstep((k - 0.32) / 0.68);
      D.tip(ctx, x, y0 + (k < 0.32 ? 0.4 * sstep(k / 0.32) : 0), grow, 0, al);
      if (k >= 0.32) {
        // (let go: falling (g 520 px/s²) to the ground, then a splat)
        const T = (k - 0.32) * per;
        const tf = Math.sqrt(Math.max(0, -(y0 + 0.4)) / 260);
        if (T < tf) D.fall(ctx, x, y0 + 0.4 + 260 * T * T, 0.62, 0, al);
        else {
          ctx.save();
          ctx.globalAlpha *= al;
          D.splat(ctx, x, (T - tf) / 0.3);
          ctx.restore();
        }
      }
    }
  }
  // ---- happy: tiny bubbles let go of its fuzz and rise ----
  const bub = a.mrBubbly ?? 0;
  if (bub > 0.2) {
    for (let i = 0; i < 4; i++) {
      const k = frac(t * 0.42 + i * 0.27);
      const n = Math.floor(t * 0.42 + i * 0.27);
      const q = -Math.PI / 2 + (hash(n * 5 + i) - 0.5) * 2.6;
      const x = C[0] + Math.cos(q) * RB * 0.95 + Math.sin(k * 9 + i) * 0.8;
      const y = C[1] + Math.sin(q) * RB * 0.95 - k * 18;
      const r = 0.5 + hash(n + i * 9) * 0.7;
      if (k < 0.86) bubbleAt(ctx, x, y, r, sstep(k / 0.12) * clamp((bub - 0.2) / 0.4, 0, 1));
      else popAt(ctx, x, y, r, (k - 0.86) / 0.09, i);
    }
  }
  // ---- the idle bubble: blown, rising to the glass, popping ----
  const I = st.mrIdle;
  if (I && I.calm > 0.5 && !a.vgMove) {
    const tt = I.tt;
    if (tt > 3.3 && tt < 4.4) bubbleAt(ctx, mouth[0] + 0.9, mouth[1], 2.2 * sstep((tt - 3.3) / 1.1), 1);
    else if (tt >= 4.4 && tt < 7.4) {
      const k = (tt - 4.4) / 3;
      // (it lets go of its lips and drifts out clear of its face first, then rises, wobbling, to the glass)
      const x = mouth[0] + 0.9 + 5 * sstep(k / 0.2) + Math.sin(k * 11) * 1.1 * sstep(k / 0.2);
      const y = mouth[1] - 70 * k;
      bubbleAt(ctx, x, y, 2.2 + k * 0.4, 1);
    } else if (tt >= 7.4 && tt < 7.8) popAt(ctx, mouth[0] + 5.9 + Math.sin(11) * 1.1, mouth[1] - 70, 2.6, (tt - 7.4) / 0.22, 0.4);
  }
  // ---- its moves' effects ----
  const cur = a.vgMove;
  if (!cur || !cur.mv.fx) return;
  const { t: mt, mv } = cur;
  const F = mv.fx;
  if (F.dust) for (const d0 of F.dust) dustAt(ctx, bk.pivot[0] - (d0 < 0.1 ? 2 : -2), since(d0, mt, 0.45));
  if (F.swoosh && mt >= F.swoosh[0] && mt <= F.swoosh[1] + 0.2) {
    // two soft curved streaks hugging the ball's back, the way the air closes behind it
    const k = clamp((mt - F.swoosh[0]) / (F.swoosh[1] - F.swoosh[0]), 0, 1);
    const al = mt > F.swoosh[1] ? 1 - (mt - F.swoosh[1]) / 0.2 : sstep(k * 4);
    ctx.save();
    ctx.lineCap = 'round';
    for (const [rr, a0, a1, lw] of [[RB + 2.2, 2.1, 3.6, 1.1], [RB + 4.2, 2.4, 3.4, 0.7]]) {
      ctx.globalAlpha = al * 0.75;
      ctx.beginPath();
      ctx.arc(C[0], C[1], rr, a0, a1);
      ctx.lineWidth = lw;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    }
    ctx.restore();
  }
  if (F.boing != null) {
    const k = since(F.boing, mt, 0.32);
    if (k >= 0 && k <= 1) {
      const e = 1 - (1 - k) ** 2;
      const x = C[0] + RB + 1;
      ctx.save();
      ctx.globalAlpha = (1 - k) * 0.9;
      for (const [rk, lw] of [[1, 0.8], [0.6, 0.5]]) {
        ctx.beginPath();
        ctx.ellipse(x, C[1], (1.5 + e * 3) * rk, (3 + e * 5) * rk, 0, -1.2, 1.2);
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  if (F.bubbles) {
    // a cluster of five, blown one after another, floating out on wobbly arcs to about where you stand, popping there
    const [b0, b1] = F.bubbles;
    for (let i = 0; i < 5; i++) {
      const s0 = b0 + i * 0.04;
      const pAt = b1 - 0.06 + hash(i + 2) * 0.12;
      if (mt < s0) continue;
      const k = clamp((mt - s0) / (pAt - s0), 0, 1);
      const reach = 16 + hash(i * 3) * 9;
      const r = (0.9 + hash(i * 11) * 1.3) * (0.35 + 0.65 * sstep(k * 5));
      // (born at its lips, its edge just touching them, pushed out ahead at once)
      const x = mouth[0] + r * 0.9 + reach * (1 - (1 - k) ** 2);
      const y = mouth[1] + 0.6 - (hash(i * 7) - 0.3) * 6 * sstep(k * 1.4) - Math.sin(k * Math.PI) * 1.5 + Math.sin(k * 8 + i) * 0.5 * k;
      if (mt < pAt) bubbleAt(ctx, x, y, r, 1);
      else popAt(ctx, x, y, r, (mt - pAt) / 0.22, i);
    }
  }
  if (F.spray) {
    // water flung off its fuzz as it shakes: drops leaving the rim along it, both ways in turn, flying out in arcs
    const [s0, s1] = F.spray;
    for (let i = 0; i < 16; i++) {
      const born = s0 + (i / 16) * (s1 - s0);
      const T = mt - born;
      if (T < 0 || T > 0.5) continue;
      const q = -Math.PI * 0.95 + hash(i * 2.3) * Math.PI * 0.9 + (i % 2 ? Math.PI * 0.95 : 0);
      const side = Math.cos(q) >= 0 ? 1 : -1;
      const p0 = [C[0] + Math.cos(q) * RB, C[1] + Math.sin(q) * RB];
      const vx = side * (26 + hash(i) * 22);
      const vy = -18 - hash(i + 5) * 18;
      const x = p0[0] + vx * T;
      const y = p0[1] + vy * T + 110 * T * T;
      if (y < -0.3) dropAt(ctx, x, y, 0.55 + hash(i + 1) * 0.35, Math.atan2(vy + 220 * T, vx) + Math.PI / 2, 1 - sstep((T - 0.35) / 0.15));
    }
    // and a soft fan of spray at each side at the height of it
    const k = clamp((mt - s0) / (s1 - s0), 0, 1);
    const al = Math.sin(Math.PI * k) * 0.55;
    if (al > 0.02) {
      ctx.save();
      ctx.lineCap = 'round';
      for (const sd of [-1, 1]) {
        ctx.globalAlpha = al;
        ctx.beginPath();
        ctx.arc(C[0], C[1], RB + 3.2, sd > 0 ? -0.5 : Math.PI - 0.5, sd > 0 ? 0.5 : Math.PI + 0.5);
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = WATER.lt;
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
