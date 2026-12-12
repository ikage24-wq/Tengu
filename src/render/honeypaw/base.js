// The Honeypaw's body (2026-12-12): Petal Meadow's honey bear cub, the Blossom Kit's rework. Begun as its own copy of
// the tiger cub base (render/mobs/blankcat.js, by tools/studio/new-monster.mjs; the base itself never edited) and kept
// to that base's animal: a chunky four-legged cub, every leg its own, the body one smooth shape over them, outlined
// only on its outer edge. Rebuilt for the cub in three dimensions, so it can truly come round to face us when it
// turns (the player: never an instant turn, never a flip): every point of it has a place across its width as well as
// along and up, and is seen from where its turn has brought it.
//
// The cub, seen side on, facing right (units: game px at size 1; x forward, y down, z toward us):
//   body   a round bean in two soft rounds, its chest and its rump, one shape; lit from above and in front, its
//          belly in shade, a cream crescent on its chest (a moon bear's), its haunch rounding out over its near hind
//          leg as seen from the side
//   legs   four short thick legs, each from its shoulder or hip inside the body down to its paw, bending at one joint
//          (the hind knee a little forward, the fore elbow back); wide flat paws it walks on whole, heel to toe, like
//          a bear; dipped in honey to the ankle ("honey socks", glossy amber), its keepsake from the meadow's hive
//   head   big and round, held low on its chest with no neck to speak of (head.js: its face, its ears on springs, its
//          crown tufts, a cherry petal stuck behind its near ear)
//   tail   a little round stub
// Its walk (its own, 2026-12-12): a bear's amble, the four paws in turn (a hind, then the forepaw on its side; the
// other hind, the other fore), each set down heel first and rolled to the toe, peeled off heel first and swung low;
// the body rocks a little from its shoulders to its hips as each pair takes the weight and sways toward the hind paw
// that holds it, the head nodding just after the shoulders. Calm: under two strides a second, never a hop.
import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { E } from '../mobs/kit.js';
import { sprite } from '../pixel.js';
import { mixHex, rgba, PIECE_LOG } from '../bossart/kit.js';
import { shown, noLines } from '../partview.js';
import { T as HT, FACE_YAW, FACE_TABLE, DRAW as HDRAW, drawHeadPart, muzzleAt, earAt } from './head.js';
import { blinker, faceSwitch } from '../bossart/face.js';

const D2R = Math.PI / 180;
const lerp = (a, b, u) => a + (b - a) * u;
const ss = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
const rot2 = ([x, y], r) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
const { F, CR, HONEY: HN } = HT;

// ---------- The cub (rig units, standing at rest) ----------
// Its body's two rounds: [x, y, half-length, half-height, half-width].
const RUMP = [-4.0, -11.6, 5.6, 4.9, 5.9];
const CHEST = [3.0, -12.2, 5.0, 5.1, 5.4];
// (the body turns about here as it rocks)
const PIVOT = [0, -11.8];
// Its legs: shoulder or hip [x, y, z] (z: across, toward us on the near side), its two bones, its widths (top, joint,
// ankle), which way its joint bends (+1 forward), where its paw rests, and when it steps (a share of the stride:
// a hind, then the fore on that side, then the other pair); `stand`: a far paw's own place standing.
const LEGS = {
  hindN: { hind: true, side: 1, at: [-4.6, -9.4, 3.6], len: [4.0, 3.9], w: [5.4, 4.2, 3.6], bend: 1, rest: -4.4, ph: 0 },
  foreN: { hind: false, side: 1, at: [3.4, -9.6, 3.1], len: [4.0, 3.9], w: [4.4, 3.8, 3.4], bend: -1, rest: 3.7, ph: 0.25 },
  hindF: { hind: true, side: -1, at: [-4.6, -9.4, -3.6], len: [4.0, 3.9], w: [5.4, 4.2, 3.6], bend: 1, rest: -5.0, stand: -3.0, ph: 0.5 },
  foreF: { hind: false, side: -1, at: [3.4, -9.6, -3.1], len: [4.0, 3.9], w: [4.4, 3.8, 3.4], bend: -1, rest: 4.6, stand: 5.0, ph: 0.75 },
};
// Its paws: the sole's length, height and width; where the ankle sits on it.
const PAW = { len: 3.6, h: 2.0, wz: 3.2, ankle: [-0.45, -0.8] };
// Its head's middle (head.js draws it at this size), and its stub tail.
const HEAD_AT = [7.1, -20.8];
const TAIL = { at: [-9.2, -13.4], r: 1.9 };
// Its amble: ground covered each stride, the share of it a paw is down, how high a paw swings, the rocking.
const GAIT = { cycle: 9.6, duty: 0.6, liftF: 1.9, liftH: 1.6, rock: 0.22, sway: 0.4, nod: 0.3 };
// How it's seen: its body turned a little toward us (its head more: head.js's FACE_YAW), and seen a touch from above.
const VIEW = { yaw0: 0.4, tilt: 0.12 };
// Its height as drawn (its ear tips to its soles) and its length.
const TOP = HEAD_AT[1] - 7.8 * 1.42;
export const HONEYPAW_H = Math.round(-TOP);
export const HONEYPAW_W = 24;

// ---------- Its amble ----------
// A paw at stride phase u: where it is along the ground from its rest (dx), how high (lift), how its sole rolls
// (+ toe down), and whether it's down. Down for `duty` of the stride, carried back under it as it walks on; then
// peeled off heel first, swung low and forward, its toe up as it reaches to set its heel down.
function pawAt(u, L) {
  const q = (((u - L.ph) % 1) + 1) % 1;
  const reach = (GAIT.cycle * GAIT.duty) / 2;
  const LIFT = L.hind ? GAIT.liftH : GAIT.liftF;
  if (q < GAIT.duty) {
    const s = q / GAIT.duty;
    // (heel strike: toe up, rolled flat; flat; the heel peeling up at the end)
    const roll = s < 0.14 ? -6 * (1 - ss(s / 0.14)) : s > 0.72 ? 10 * ss((s - 0.72) / 0.28) : 0;
    return { dx: reach * (1 - 2 * s), lift: 0, roll: roll * D2R, down: true };
  }
  const v = (q - GAIT.duty) / (1 - GAIT.duty);
  const e = v * v * v * (v * (v * 6 - 15) + 10);
  const roll = v < 0.3 ? lerp(10, 15, ss(v / 0.3)) : v < 0.65 ? lerp(15, 0, ss((v - 0.3) / 0.35)) : lerp(0, -6, ss((v - 0.65) / 0.35));
  return { dx: -reach + 2 * reach * e, lift: LIFT * Math.sin(Math.PI * Math.min(1, v * 1.08)) ** 1.25, roll: roll * D2R, down: false };
}

// ---------- Its moves ----------
// A gentle cub that fights back only when it's hit, each blow its own: Honey Swat, Tumble Bump, Bear Hug Flop, in
// turn. Each a function of T: through its wind-up from -1 to 0 (the game's wind-up, world/mobs.js), then the seconds
// after the blow. `add`: on top of its stance; `set`: outright (its forepaws: weight 0..1 and where, in px from under
// its middle along the ground, x forward, y down); `ev`: what it leaves behind at a moment (drawFx).
// (a value through keys [[T, v], ...], eased from each to the next)
const kv = (T, K) => {
  if (T <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (T <= K[i][0]) return lerp(K[i - 1][1], K[i][1], ss((T - K[i - 1][0]) / (K[i][0] - K[i - 1][0])));
  return K[K.length - 1][1];
};
// (in over a..b, held, out over c..d)
const env = (x, a0, a1, b0, b1) => (x < a0 || x > b1 ? 0 : x < a1 ? ss((x - a0) / (a1 - a0)) : x < b0 ? 1 : 1 - ss((x - b0) / (b1 - b0)));
const HP_MOVES = {
  // Honey Swat: rears back, its sticky honey paw cocked high, and swats it down in front of it (honey splats and
  // drips fly); then "oh!", it shakes the sticky paw and licks its lips.
  swat: {
    len: 0.95,
    ev: [[0.07, 'splat']],
    at(T, t) {
      const shk = env(T, 0.4, 0.45, 0.58, 0.64);
      return {
        add: {
          x: kv(T, [[-1, 0], [-0.5, -0.9], [-0.05, -1.2], [0.07, 1.6], [0.3, 1.3], [0.8, 0]]),
          pitch: kv(T, [[-1, 0], [-0.5, -8], [-0.05, -10], [0.07, 9], [0.3, 7], [0.8, 0]]),
          crouch: kv(T, [[-1, 0], [-0.05, 0.1], [0.07, 0.55], [0.3, 0.45], [0.8, 0]]),
          head: kv(T, [[-1, 0], [-0.5, 2], [-0.05, 3], [0.07, 9], [0.3, 8], [0.8, 0]]),
          ears: kv(T, [[-1, 0], [-0.6, -0.35], [0.07, -0.15], [0.4, 0.1], [0.85, 0]]) + 0.25 * Math.sin(TAU * 8 * t) * shk,
          wag: 0.5 * Math.sin(TAU * 3 * t) * env(T, 0.6, 0.7, 0.85, 0.95),
        },
        set: {
          paw: kv(T, [[-1, 0], [-0.6, 1], [0.62, 1], [0.85, 0]]),
          pnx: kv(T, [[-1, 7.6], [-0.5, 10.4], [-0.05, 10.6], [0.07, 7.0], [0.3, 7.0], [0.42, 7.2], [0.6, 7.4]]),
          pny: kv(T, [[-1, -5.6], [-0.5, -8.6], [-0.05, -9.2], [0.07, -1.1], [0.3, -1.1], [0.42, -4.4], [0.6, -4.8]]),
          pnr: kv(T, [[-1, 0.55], [-0.5, -0.5], [0.07, 0], [0.3, 0], [0.42, 0.55]]),
        },
        shake: [0.7 * Math.sin(TAU * 8 * t) * shk, 0.45 * Math.sin(TAU * 8 * t + 1.3) * shk],
        face: T < 0.34 ? 'focus' : T < 0.62 ? 'wide' : 'lick',
        eye: T < 0.1 ? [0.45, 0.35] : [0.3, 0.6],
      };
    },
  },
  // Tumble Bump: crouches, rump up, a wiggle; then a little head bonk into you, eyes squeezed shut (a puff of
  // petals); rocks back, shakes its head, dizzy for a moment, and is pleased with itself.
  bump: {
    len: 0.9,
    ev: [[0.06, 'puff']],
    at(T, t) {
      const wig = env(T, -0.55, -0.45, -0.12, -0.04);
      const dz = env(T, 0.36, 0.42, 0.6, 0.75);
      return {
        add: {
          crouch: kv(T, [[-1, 0], [-0.6, 0.8], [-0.05, 0.85], [0.06, 0.25], [0.3, 0.2], [0.8, 0]]),
          x: kv(T, [[-1, 0], [-0.6, -1.4], [-0.05, -1.7], [0.06, 2.8], [0.22, 3.0], [0.45, -0.4], [0.8, 0]]) + 0.35 * Math.sin(TAU * 6 * t) * wig,
          pitch: kv(T, [[-1, 0], [-0.6, 7], [-0.05, 8], [0.06, 4], [0.3, 2], [0.8, 0]]),
          head: kv(T, [[-1, 0], [-0.6, 15], [-0.05, 18], [0.06, 20], [0.25, 16], [0.5, -3], [0.8, 0]]),
          neck: kv(T, [[-1, 0], [-0.6, 0.2], [0.06, 0.65], [0.3, 0.5], [0.7, 0]]),
          ears: kv(T, [[-1, 0], [-0.6, -0.5], [0.06, -0.75], [0.3, -0.2], [0.6, 0.1], [0.9, 0]]),
          wag: Math.sin(TAU * 7 * t) * wig,
          roll: 8 * Math.sin(TAU * 2.6 * (T - 0.36)) * dz,
        },
        face: T < 0 ? 'focus' : T < 0.34 ? 'happy' : T < 0.62 ? 'dizzy' : 'happy',
        eye: [0.5, 0.15],
      };
    },
  },
  // Bear Hug Flop: rears up on its hind legs, forepaws out ("rawr!"), wobbling to keep its balance, and flops forward
  // onto you with both paws (a soft thump, petals flying), then pushes itself up, pleased.
  flop: {
    len: 0.95,
    ev: [[0.08, 'thump']],
    at(T, t) {
      const wob = env(T, -0.6, -0.45, -0.14, -0.05);
      return {
        add: {
          pitch: kv(T, [[-1, 0], [-0.55, -34], [-0.1, -38], [0.08, 12], [0.35, 9], [0.85, 0]]),
          lift: kv(T, [[-1, 0], [-0.55, -1.5], [-0.1, -1.9], [0.08, 0.6], [0.35, 0.4], [0.85, 0]]),
          x: kv(T, [[-1, 0], [-0.55, -1.0], [-0.1, -1.2], [0.08, 2.0], [0.35, 1.6], [0.85, 0]]) + 0.35 * Math.sin(TAU * 3 * t) * wob,
          crouch: kv(T, [[-1, 0], [-0.1, 0], [0.08, 0.5], [0.35, 0.4], [0.85, 0]]),
          head: kv(T, [[-1, 0], [-0.55, -4], [-0.1, -6], [0.08, 8], [0.35, 5], [0.85, 0]]),
          ears: kv(T, [[-1, 0], [-0.5, 0.35], [0.06, -0.5], [0.3, 0.2], [0.7, 0]]),
          roll: 4 * Math.sin(TAU * 3 * t + 0.8) * wob,
        },
        set: {
          paw: kv(T, [[-1, 0], [-0.55, 1], [0.55, 1], [0.85, 0]]),
          pawF: kv(T, [[-1, 0], [-0.45, 1], [0.55, 1], [0.85, 0]]),
          pnx: kv(T, [[-1, 7.6], [-0.55, 10.0], [-0.1, 10.4], [0.08, 7.6]]),
          pny: kv(T, [[-1, -5.6], [-0.55, -11.0], [-0.1, -11.6], [0.08, -1.1]]),
          pnr: kv(T, [[-1, 0.55], [-0.55, -0.9], [0.08, 0]]),
          pfx: kv(T, [[-1, 7.2], [-0.45, 9.6], [-0.1, 10.0], [0.08, 7.2]]),
          pfy: kv(T, [[-1, -5.6], [-0.45, -11.6], [-0.1, -12.2], [0.08, -1.1]]),
          pfr: kv(T, [[-1, 0.55], [-0.45, -0.9], [0.08, 0]]),
        },
        face: T < 0 ? 'wide' : T < 0.4 ? 'focus' : 'happy',
        eye: T < 0 ? [0.3, -0.2] : [0.4, 0.4],
      };
    },
  },
};
const HP_POOL = ['swat', 'bump', 'flop'];
// Which move it's in, and how far: its own move played in the studio (m.act), or the game's attack (a.ph), each the
// next in turn, picked as its wind-up starts (or as it strikes, if none was seen).
function moveOf(m, a, st) {
  const now = a.now ?? 0;
  if (m.act && HP_MOVES[m.act.name]) {
    const T = now - m.act.at;
    if (T >= 0 && T < 0.5 + HP_MOVES[m.act.name].len) return { name: m.act.name, T: T < 0.5 ? T / 0.5 - 1 : T - 0.5, key: `act${m.act.at}` };
  }
  const ph = a.ph ?? {};
  const pick = () => {
    st.hpMvN = (st.hpMvN ?? m.uid ?? 0) + 1;
    st.hpPick = m.move && HP_MOVES[m.move] ? m.move : HP_POOL[st.hpMvN % HP_POOL.length];
  };
  const winding = (m.windup ?? 0) > 0 || (ph.antic > 0 && ph.since < 0);
  if (winding && !st.hpWind) pick();
  if (winding) st.hpWound = now;
  st.hpWind = winding;
  if (ph.since >= 0 && m.attackAt !== st.hpAtkAt) {
    if (now - (st.hpWound ?? -9) > 0.35) pick();
    st.hpAtkAt = m.attackAt;
  }
  const name = HP_MOVES[st.hpPick] ? st.hpPick : HP_POOL[0];
  if (winding) return { name, T: (ph.antic ?? 0) - 1, key: `w${st.hpMvN ?? 0}` };
  if (ph.since >= 0 && ph.since < HP_MOVES[name].len) return { name, T: ph.since, key: `w${st.hpMvN ?? 0}` };
  return null;
}

// ---------- What its moves leave behind: honey and petals, round and soft, in the meadow's colours ----------
const HONEY = { hi: '#ffe58f', mid: '#ffb52e', lo: '#d47a14', line: '#8a4a12' };
const PETAL = { hi: '#fff3f7', mid: '#ffc6d8', lo: '#f49cba', line: '#c76c8e' };
const hsh = (n) => {
  const q = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return q - Math.floor(q);
};
// (a drop of honey in flight: round, a short soft tail back along its way, a glint)
function honeyDrop(ctx, x, y, r, vx, vy, al) {
  const tail = Math.min(r * 1.5, Math.hypot(vx, vy) * 0.012);
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(vy, vx));
  const p = new Path2D();
  p.moveTo(-r - tail, 0);
  p.bezierCurveTo(-r - tail * 0.4, -r * 0.7, -r * 0.6, -r, 0, -r);
  p.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
  p.bezierCurveTo(-r * 0.6, r, -r - tail * 0.4, r * 0.7, -r - tail, 0);
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = HONEY.line;
  ctx.stroke(p);
  const g = ctx.createRadialGradient(r * 0.25, -r * 0.35, 0, 0, 0, r * 1.4);
  g.addColorStop(0, HONEY.hi);
  g.addColorStop(0.5, HONEY.mid);
  g.addColorStop(1, HONEY.lo);
  ctx.fillStyle = g;
  ctx.fill(p);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(r * 0.3, -r * 0.35, r * 0.3, 0, TAU);
  ctx.fill();
  ctx.restore();
}
// (a puddle of honey on the ground: three soft round lobes, flattened by the view, a shine)
function honeySplat(ctx, x, y, sz, al) {
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.scale(sz, sz * 0.4);
  const p = new Path2D();
  for (const [cx, cy, rx, ry] of [[0, 0, 3.0, 2.8], [-2.7, 0.5, 1.6, 1.5], [2.8, 0.3, 1.4, 1.3]]) {
    p.moveTo(cx + rx, cy);
    p.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  }
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = HONEY.line;
  ctx.stroke(p);
  const g = ctx.createLinearGradient(0, -3, 0, 3);
  g.addColorStop(0, HONEY.hi);
  g.addColorStop(0.45, HONEY.mid);
  g.addColorStop(1, HONEY.lo);
  ctx.fillStyle = g;
  ctx.fill(p);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.ellipse(-0.8, -1.2, 1.2, 0.6, -0.2, 0, TAU);
  ctx.fill();
  ctx.restore();
}
// (a cherry petal: round, a soft notch at its tip, pale at its base, tumbling as it falls)
function petal(ctx, x, y, L, rot, flip, al) {
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(flip, 1);
  const p = new Path2D();
  p.moveTo(0, L * 0.5);
  p.bezierCurveTo(-L * 0.62, L * 0.2, -L * 0.55, -L * 0.48, -L * 0.13, -L * 0.5);
  p.quadraticCurveTo(0, -L * 0.32, L * 0.13, -L * 0.5);
  p.bezierCurveTo(L * 0.55, -L * 0.48, L * 0.62, L * 0.2, 0, L * 0.5);
  ctx.lineWidth = 0.55;
  ctx.strokeStyle = PETAL.line;
  ctx.stroke(p);
  const g = ctx.createLinearGradient(0, L * 0.5, 0, -L * 0.5);
  g.addColorStop(0, PETAL.hi);
  g.addColorStop(0.5, PETAL.mid);
  g.addColorStop(1, PETAL.lo);
  ctx.fillStyle = g;
  ctx.fill(p);
  ctx.restore();
}
// (petals flung out from a point, drifting down, swaying, tumbling, fading)
function petalBurst(ctx, f, u, n, spread, up, out) {
  for (let i = 0; i < n; i++) {
    const h = (k) => hsh(f.seed * 7.31 + i * 13.7 + k);
    const ang = -Math.PI / 2 + (h(1) - 0.5) * spread + out;
    const sp = 22 + 26 * h(2);
    const vx = Math.cos(ang) * sp;
    const vy = Math.sin(ang) * sp * up;
    const k = 2.6;
    const d = (1 - Math.exp(-k * u)) / k;
    const x = f.x + vx * d + 2.2 * Math.sin(5 * u + i) * u;
    const y = f.y + vy * d + 9 * u * u;
    const al = 1 - ss((u - 0.55) / 0.45);
    petal(ctx, x, y, 1.5 + 0.6 * h(3), h(4) * TAU + (h(5) - 0.5) * 9 * u, Math.max(0.2, Math.abs(Math.cos(h(6) * 6 + 7 * u))) * (h(7) < 0.5 ? -1 : 1), al);
  }
}
function drawFx(ctx, a, layer) {
  const fx = a.mo.rig?.hpFx;
  if (!fx?.length) return;
  const now = a.now ?? 0;
  while (fx.length && now - fx[0].t0 > 1.6) fx.shift();
  for (const f of fx) {
    const u = now - f.t0;
    if (u < 0) continue;
    if (f.kind === 'splat') {
      if (layer === 'under') honeySplat(ctx, f.x + 1.2, f.y, 0.55 + 0.45 * ss(u / 0.08), 1 - ss((u - 0.7) / 0.6));
      else
        for (let i = 0; i < 5; i++) {
          const h = (k) => hsh(f.seed * 3.7 + i * 9.1 + k);
          const vx = (h(1) - 0.35) * 46;
          const vy = -(34 + 26 * h(2));
          const tl = (-vy + Math.sqrt(vy * vy + 2 * 260 * 1.6)) / 260;
          const tt = Math.min(u, tl);
          const x = f.x + 1 + vx * tt;
          const y = f.y - 1.6 + vy * tt + 130 * tt * tt;
          const al = 1 - ss((u - 0.6) / 0.35);
          if (u < tl) honeyDrop(ctx, x, y, 0.55 + 0.35 * h(3), vx, vy + 260 * tt, al);
          else honeySplat(ctx, x, f.y, 0.16 + 0.08 * h(3), al);
        }
    } else if (f.kind === 'puff' && layer === 'over') petalBurst(ctx, f, u, 7, 2.2, 0.8, 0.5);
    else if (f.kind === 'thump') {
      if (layer === 'under') {
        // (a soft ring of dust pushed out along the ground)
        const al = 0.6 * (1 - ss(u / 0.5));
        if (al > 0.01) {
          ctx.save();
          ctx.globalAlpha *= al;
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = 'rgba(255, 244, 236, 1)';
          ctx.beginPath();
          ctx.ellipse(f.x, f.y, 3 + 11 * ss(u / 0.5), (3 + 11 * ss(u / 0.5)) * 0.24, 0, 0, TAU);
          ctx.stroke();
          ctx.restore();
        }
      } else {
        petalBurst(ctx, f, u, 5, 1.4, 1, -0.9);
        petalBurst(ctx, { ...f, seed: f.seed + 1 }, u, 5, 1.4, 1, 0.9);
      }
    }
  }
}

// ---------- Seeing it from its turn ----------
// How far its BODY has come round, 0 side on to 1 square to us. Only its face turns to us (rig turnF, held round the
// middle of the turn); its body stays side on, twisting a little toward us (a three-quarter at most), and swings
// through only at the very middle, where the drawing changes sides, quickly, behind its face, which is looking right
// at you by then. The player 2026-12-12, of a monster square to us mid-turn: "remove the fking front view dog shit";
// the pick: "face us view", the face, never the whole body. (From the rig's own even-paced turn `_tu`, eased as
// the rig eases it, so the body's swing lands exactly where the mirror changes: no flip, no squeeze.)
const TWIST = 0.25;
const SWING = 0.22;
function bodyTurnOf(a) {
  const tu = a.mo?.rig?._tu;
  if (tu === undefined) return 0;
  const e = tu * tu * (3 - 2 * tu);
  const dm = Math.abs(2 * e - 1);
  const tw = TWIST * ss(clamp((1 - dm) / 0.7, 0, 1));
  return tw + (1 - tw) * ss(clamp((SWING - dm) / SWING, 0, 1));
}
// Its view: θ from its usual three-quarter side view round to facing us. A point (x, y, z) -> [X, Y, depth].
function viewOf(turnF) {
  // (straight from turnF, already eased by the rig: a second ease on top swung it round in a tenth of a second)
  const th = VIEW.yaw0 + (Math.PI / 2 - VIEW.yaw0) * clamp((turnF ?? 0) / 0.96, 0, 1);
  const c = Math.cos(th);
  const s = Math.sin(th);
  const k = VIEW.tilt;
  // (seen a touch from above: nearer is a little lower; the near paws stay on the ground line seen side on)
  const k0 = k * 2.5 * Math.cos(VIEW.yaw0);
  const P = ([x, y, z]) => {
    const D = x * s + z * c;
    return [x * c - z * s, y + k * D - k0, D];
  };
  // A rounded solid (half-sizes a, b, c along its length, height and width), its length tipped by `pitch`, as the
  // ellipse it makes on the screen: [X, Y, r1, r2, angle, depth].
  const ell = (ctr, a, b, cz, pitch = 0) => {
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const axes = [[a * cp, a * sp, 0], [-b * sp, b * cp, 0], [0, 0, cz]].map(([x, y, z]) => {
      const D = x * s + z * c;
      return [x * c - z * s, y + k * D];
    });
    let xx = 0;
    let xy = 0;
    let yy = 0;
    for (const [u, w] of axes) {
      xx += u * u;
      xy += u * w;
      yy += w * w;
    }
    const m = (xx + yy) / 2;
    const d = Math.sqrt(((xx - yy) / 2) ** 2 + xy * xy);
    const [X, Y, D] = P(ctr);
    return [X, Y, Math.sqrt(m + d), Math.sqrt(Math.max(1e-4, m - d)), 0.5 * Math.atan2(2 * xy, xx - yy), D];
  };
  return { th, c, s, P, ell };
}

// Two-bone leg: from its top to its ankle, its joint pushed out `bend` along x. -> the joint.
function kneeOf(top, ank, l1, l2, bend) {
  const d = [ank[0] - top[0], ank[1] - top[1], ank[2] - top[2]];
  const len = Math.hypot(...d) || 1e-6;
  const L = Math.min(len, (l1 + l2) * 0.999);
  const dn = d.map((v) => v / len);
  const along = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
  const perp = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  // (bent toward +x or -x, square to the leg)
  const b = [bend, 0, 0];
  const dot = b[0] * dn[0];
  let n = [b[0] - dot * dn[0], -dot * dn[1], -dot * dn[2]];
  const nl = Math.hypot(...n) || 1;
  n = n.map((v) => v / nl);
  return [top[0] + dn[0] * along + n[0] * perp, top[1] + dn[1] * along + n[1] * perp, top[2] + dn[2] * along + n[2] * perp];
}

// ---------- The rig ----------
// (its forepaws' lifts at rest: none, and where one would go)
const PAWS0 = { pnx: 7.6, pny: -5.6, pnr: 0.55, pawF: 0, pfx: 7.2, pfy: -5.6, pfr: 0.55 };
const CH = ['x', 'lift', 'pitch', 'crouch', 'head', 'roll', 'look', 'ears', 'wag', 'neck', 'paw', 'pnx', 'pny', 'pnr', 'pawF', 'pfx', 'pfy', 'pfr'];
const EMPTY = () => sprite('rig|blankempty', () => ({ w: 1, h: 1, shapes: [], res: 1, bare: true }));
const MOUTH = (() => {
  const m = muzzleAt(FACE_YAW);
  return [m.x * HDRAW, (m.y + m.ry * 0.55) * HDRAW];
})();

function honeyRig() {
  // ---- where everything is, this frame ----
  function skeleton(S, a) {
    const st = a.mo.rig;
    const w = a.walkW ?? 0;
    const u = st.hpU ?? 0;
    const bt = bodyTurnOf(a);
    const V = viewOf(bt * 0.96);
    // the amble's rocking: hips highest as a hind paw passes under them, shoulders as a forepaw does (a quarter
    // stride on), so it rocks from one to the other; its weight over the hind paw that holds it
    const hipB = -GAIT.rock * Math.cos(4 * Math.PI * (u - GAIT.duty / 2)) * w;
    const shB = -GAIT.rock * Math.cos(4 * Math.PI * (u - 0.25 - GAIT.duty / 2)) * w;
    const sway = GAIT.sway * Math.cos(TAU * (u - GAIT.duty / 2)) * w;
    const pitch = S.pitch * D2R + Math.atan2(shB - hipB, CHEST[0] - RUMP[0]);
    const drop = clamp(S.crouch, 0, 1) * 2.2;
    const lift = S.lift + drop + (hipB + shB) / 2;
    // (a point of its body: turned about its middle by the rocking, swayed across)
    const bp = ([x, y, z]) => {
      const [rx, ry] = rot2([x - PIVOT[0], y - PIVOT[1]], pitch);
      return [S.x + PIVOT[0] + rx, PIVOT[1] + ry + lift, z + sway];
    };
    const breath = 1 + (S.breath ?? 0);
    // (square to you mid-turn, its body and legs a touch rounder across: a plump little cub from the front too)
    const zk = 1 + 0.2 * (st.hpSpl ?? 0);
    const body = [RUMP, CHEST].map(([x, y, rx, ry, rz]) => ({ c3: bp([x, y, 0]), e: V.ell(bp([x, y, 0]), rx, ry * breath, rz * zk, pitch) }));
    // its legs: each paw where the amble has it (or at rest), its ankle on it, its joint between
    const legs = {};
    // (its paws on the ground: where each is, seen from here (X along the ground as drawn, D its depth), kept from
    // frame to frame, so a paw that's down stays where it was set down whatever the body does above it)
    const kT = lerp(1, 0.55, bt);
    const half = (GAIT.cycle * GAIT.duty) / 2;
    const reach = half * kT * (st.hpRk ?? 1);
    const pw = (st.hpPaw ??= {});
    const standing = w < 0.02;
    const dtS = Math.min(0.05, Math.max(0, a.dt ?? 0));
    const homes = {};
    for (const [k, L] of Object.entries(LEGS)) {
      const g = pawAt(u, L);
      const lf = g.lift * w;
      const r = g.roll * w;
      const pz0 = L.at[2] * (L.hind ? 0.98 : 0.9) * (1 + 0.55 * (st.hpSpl ?? 0));
      // (standing, its far paws stand a little forward of its near ones, all four seen; walking, where each steps clearest)
      const rest = lerp(L.stand ?? L.rest, L.rest, w) + S.x * 0.3 * (1 - w);
      const Xr = rest * V.c - pz0 * V.s;
      const Dr = rest * V.s + pz0 * V.c;
      const P = (pw[k] ??= { X: Xr, D: Dr, X0: Xr, D0: Dr, up: false });
      homes[k] = [Xr, Dr];
      let stepLift = 0;
      if (standing) {
        // Standing (or turning round where it stands): its paws stay where they are, never swivelling on the ground;
        // one left too far from its place takes a quick little step back under it (below), one paw of a pair at a
        // time. (A paw still in the air as it stopped is carried on from there to its place.)
        if (P.up && !P.st) P.st = { X: P.X, D: P.D, u: 0 };
        P.up = false;
        if (P.st) {
          P.st.u = Math.min(1, P.st.u + dtS / 0.15);
          const e = ss(P.st.u);
          P.X = lerp(P.st.X, Xr, e);
          P.D = lerp(P.st.D, Dr, e);
          stepLift = (L.hind ? GAIT.liftH : GAIT.liftF) * 0.7 * Math.sin(Math.PI * P.st.u);
          if (P.st.u >= 1) P.st = null;
        }
      } else if (g.down) {
        P.st = null;
        P.up = false;
        P.X -= st.hpTravel ?? 0;
      } else {
        P.st = null;
        const q = (((u - L.ph) % 1) + 1) % 1;
        const v = clamp((q - GAIT.duty) / (1 - GAIT.duty), 0, 1);
        const e = v * v * v * (v * (v * 6 - 15) + 10);
        // (lifted part way through its swing, as it sets off: carried on from where it stood, never jumped ahead)
        if (!P.up) Object.assign(P, { up: true, X0: P.X, D0: P.D, e0: Math.min(e, 0.95) });
        const k = clamp((e - P.e0) / (1 - P.e0), 0, 1);
        P.X = lerp(P.X0, Xr + reach, k);
        P.D = lerp(P.D0, Dr, k);
      }
      const px = P.X * V.c + P.D * V.s;
      const pz = -P.X * V.s + P.D * V.c;
      let ctr = [px, -PAW.h / 2 - lf - stepLift, pz];
      // (rolled about its toe as the heel peels up, about its heel as it lands, so the sole never slides)
      if (g.down && r !== 0) {
        const pt = r > 0 ? [ctr[0] + PAW.len * 0.42, 0] : [ctr[0] - PAW.len * 0.42, 0];
        const [ox, oy] = rot2([ctr[0] - pt[0], ctr[1] - pt[1]], r);
        ctr = [pt[0] + ox, pt[1] + oy, pz];
      }
      // (a forepaw it lifts: its sticky honey paw held up low in front of it and shaken, cocked for a swat, out in
      // front as it rears up; S.paw/pawF how far, S.pnx..pfr where, along the ground under its middle. One set down
      // on the ground stays there when it's let go; the paw steps home from there (above))
      let rr = r;
      const ov = k === 'foreN' ? [S.paw, S.pnx, S.pny, S.pnr] : k === 'foreF' ? [S.pawF, S.pfx, S.pfy, S.pfr] : null;
      if (ov && (ov[0] ?? 0) > 0.001) {
        const pu = ss(clamp(ov[0], 0, 1));
        const sh = k === 'foreN' ? S.shake ?? [0, 0] : [0, 0];
        const up = [S.x + (ov[1] ?? 7.6) + sh[0], (ov[2] ?? -5.6) + sh[1], L.at[2] * 0.9];
        ctr = [lerp(ctr[0], up[0], pu), lerp(ctr[1], up[1], pu), lerp(ctr[2], up[2], pu)];
        rr = lerp(r, (ov[3] ?? 0.55) + sh[0] * 0.25, pu);
        if (standing && pu > 0.98 && up[1] > -1.6) Object.assign(P, { X: up[0] * V.c - up[2] * V.s, D: up[0] * V.s + up[2] * V.c, up: false, st: null });
      }
      const [ax, ay] = rot2(PAW.ankle, rr);
      const ank = [ctr[0] + ax, ctr[1] + ay, ctr[2]];
      const top = bp(L.at);
      const knee = kneeOf(top, ank, L.len[0], L.len[1], L.bend);
      const T = V.P(top);
      const J = V.P(knee);
      const A = V.P(ank);
      const paw = V.ell(ctr, PAW.len / 2, PAW.h / 2, PAW.wz / 2, rr);
      legs[k] = { L: zk === 1 ? L : { ...L, w: L.w.map((v) => v * (1 + (zk - 1) * 0.75)) }, T, J, A, paw, roll: rr, depth: (T[2] + A[2]) / 2, ctr };
    }
    // (standing: in each pair, if neither paw is stepping, the one left farthest from its place steps, once it's more
    // than a little way off; drawn from next frame)
    if (standing && dtS > 0) {
      for (const pair of [['hindN', 'hindF'], ['foreN', 'foreF']]) {
        if (pair.some((k) => pw[k].st)) continue;
        const off = (k) => Math.hypot(pw[k].X - homes[k][0], pw[k].D - homes[k][1]);
        const k = off(pair[0]) >= off(pair[1]) ? pair[0] : pair[1];
        if (off(k) > half * 0.3) pw[k].st = { X: pw[k].X, D: pw[k].D, u: 0 };
      }
    }
    // its head: on its chest, nodding just after its shoulders
    const nod = GAIT.nod * Math.cos(4 * Math.PI * (u - 0.25 - GAIT.duty / 2 - 0.08)) * w;
    const [hx, hy] = rot2([HEAD_AT[0] - PIVOT[0], HEAD_AT[1] - PIVOT[1]], pitch * 0.45);
    // (its neck reaching down and forward, nose to the ground or to a paw)
    const nk = clamp(S.neck ?? 0, -0.3, 1.2);
    const h3 = [S.x + PIVOT[0] + hx + nk * 1.8, PIVOT[1] + hy + lift - nod * 0.6 + drop * 0.35 + nk * 3.6, sway * 0.6];
    const hp = V.P(h3);
    const headPitch = (S.head + nod * 4 + (S.nib ?? 0)) * D2R;
    const ha = headPitch * V.c + S.roll * D2R * 0.6 * (1 - (a.turnF ?? 0));
    const mouth = [hp[0] + rot2(MOUTH, ha)[0] * V.c, hp[1] + rot2(MOUTH, ha)[1]];
    // its stub tail, wagging a little across
    const tail = V.ell(bp([TAIL.at[0], TAIL.at[1], S.wag]), TAIL.r, TAIL.r * 0.95, TAIL.r);
    // its ears: a spring trailing the head's turn and bouncing with it; each twitching on its own
    const dt = Math.min(0.05, Math.max(0, a.dt ?? 0));
    const e = (st.hpEar ??= { x: 0, v: 0, last: ha, py: hp[1], vy: 0 });
    const spin = dt > 0 ? (ha - e.last) / dt : 0;
    e.last = ha;
    const vy = dt > 0 ? (hp[1] - e.py) / dt : 0;
    const ay = dt > 0 ? (vy - e.vy) / dt : 0;
    e.py = hp[1];
    e.vy = vy;
    e.v += (-(e.x * 200) - e.v * 18 - spin * 2.5 + clamp(ay, -900, 900) * 0.0016) * dt;
    e.x = clamp(e.x + e.v * dt, -0.3, 0.3);
    const tw = a.hpTwitch ?? [0, 0];
    const flat = Math.max(0, -S.ears);
    const earN = e.x * 0.5 - tw[0] * 0.3 - flat * 0.85 + Math.max(0, S.ears) * 0.1;
    const earF = e.x * 0.5 - tw[1] * 0.3 - flat * 0.85 + Math.max(0, S.ears) * 0.1;
    const piv = V.P(bp([PIVOT[0], PIVOT[1], 0]));
    return { V, bp, body, legs, hp, ha, mouth, tail, earN, earF, piv, pitch, w, zk, pawN: S.paw ?? 0 };
  }

  // ---------- Drawing ----------
  const flashOf = (a) => Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  const col = (a, c) => {
    const k = flashOf(a);
    return k > 0 ? mixHex(c, '#ffffff', k) : c;
  };
  const INK = F.ink;
  const LW = 1.5;
  const ellPath = (p, [X, Y, r1, r2, an], grow = 0) => {
    p.moveTo(X + Math.cos(an) * (r1 + grow), Y + Math.sin(an) * (r1 + grow));
    p.ellipse(X, Y, r1 + grow, r2 + grow, an, 0, TAU);
  };
  // (a tube along points, a round at each and a band between: one shape filled nonzero)
  const tubeInto = (p, pts, wl) => {
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      const r = Math.max(0.1, wl[i] / 2);
      p.moveTo(x + r, y);
      p.arc(x, y, r, 0, TAU);
      if (i) {
        const [x0, y0] = pts[i - 1];
        const r0 = Math.max(0.1, wl[i - 1] / 2);
        const dx = x - x0;
        const dy = y - y0;
        const l = Math.hypot(dx, dy) || 1;
        const nx = -dy / l;
        const ny = dx / l;
        p.moveTo(x0 + nx * r0, y0 + ny * r0);
        p.lineTo(x0 - nx * r0, y0 - ny * r0);
        p.lineTo(x - nx * r, y - ny * r);
        p.lineTo(x + nx * r, y + ny * r);
        p.closePath();
      }
    }
  };
  const stroke = (ctx, p) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = LW;
    ctx.lineJoin = 'round';
    ctx.stroke(p);
  };
  const radial = (ctx, x, y, r, stops) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    for (const [o, c] of stops) g.addColorStop(o, c);
    return g;
  };

  // A leg: its fur from the body down, its honey sock from mid-shin over the paw; darker as it's further from us
  // (the far legs, and the hind ones when it faces us), so the legs read apart without lines between them.
  function legShape(Lg) {
    const p = new Path2D();
    tubeInto(p, [Lg.T, Lg.J, Lg.A], Lg.L.w);
    ellPath(p, Lg.paw);
    return p;
  }
  function drawLeg(ctx, a, mode, Lg) {
    const shape = legShape(Lg);
    if (mode === 'line') return stroke(ctx, shape);
    const far = clamp(-Lg.depth / 5, 0, 0.55);
    ctx.fillStyle = col(a, mixHex(mixHex(F.base, F.sh, 0.12), F.deep, far * 0.6));
    ctx.fill(shape);
    ctx.save();
    ctx.clip(shape);
    // the honey: from a little below its joint down over its paw, a rounded edge where it ends
    const top = [lerp(Lg.J[0], Lg.A[0], 0.85), lerp(Lg.J[1], Lg.A[1], 0.85)];
    const sock = new Path2D();
    const sw = lerp(Lg.L.w[1], Lg.L.w[2], 0.85) * 1.08;
    tubeInto(sock, [top, Lg.A], [sw, Lg.L.w[2] * 1.12]);
    ellPath(sock, Lg.paw, 0.2);
    const y0 = top[1] - sw / 2;
    const y1 = Lg.paw[1] + Lg.paw[3];
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    // (a far paw in the body's shadow: deeper and duller)
    const dim = (c) => mixHex(c, '#7a4a2e', far * 0.75);
    g.addColorStop(0, col(a, dim(HN.lt)));
    g.addColorStop(0.45, col(a, dim(HN.base)));
    g.addColorStop(1, col(a, dim(mixHex(HN.dk, HN.ink, 0.25))));
    ctx.fillStyle = g;
    ctx.fill(sock);
    // (its rounded top edge a touch deeper, where the honey's thick)
    ctx.strokeStyle = rgba(HN.dk, 0.55 * (1 - far * 0.5));
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.arc(top[0], top[1], sw / 2, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();
    // its shine: a soft streak down the front of the sock and a glint on the paw
    // (toward the light seen side on; in the middle facing us, so both sides are alike)
    const sv = a.bk.V.c;
    ctx.fillStyle = rgba('#fffbe6', 0.55 * (1 - far));
    ctx.beginPath();
    ctx.ellipse(lerp(top[0], Lg.A[0], 0.5) + 0.6 * sv, lerp(top[1], Lg.A[1], 0.5), 0.4, 0.9, 0.1 * sv, 0, TAU);
    ctx.fill();
    const [px, py, r1, r2, an] = Lg.paw;
    ctx.fillStyle = rgba('#fffbe6', 0.8 * (1 - far));
    ctx.beginPath();
    ctx.ellipse(px + Math.cos(an) * r1 * 0.25 * sv, py - r2 * 0.42, r1 * 0.28, r2 * 0.18, an, 0, TAU);
    ctx.fill();
    // two soft toe creases at the front of its paw (seen side on at its front end; facing us, either side of middle)
    ctx.strokeStyle = rgba(HN.ink, 0.35 * (1 - far));
    ctx.lineWidth = 0.35;
    ctx.lineCap = 'round';
    for (const [k, kf] of [[0.5, -0.32], [0.75, 0.32]]) {
      const x = lerp(px + kf * r1, px + Math.cos(an) * r1 * k, sv * sv);
      const y = lerp(py, py + Math.sin(an) * r1 * k, sv * sv);
      ctx.beginPath();
      ctx.moveTo(x, y + r2 * 0.1);
      ctx.lineTo(x + 0.1, y + r2 * 0.62);
      ctx.stroke();
    }
    ctx.restore();
  }

  // (its near forepaw lifted in front of its chest, for a swat or to look at its sticky paw: its lower leg and honey
  // paw drawn again where they're over the body, with their own outline there. On the ground it's never over the
  // body, so nothing changes)
  function drawPawOver(ctx, a, mode) {
    if (mode !== 'fill') return;
    // (only while it's lifting it: faded in with the lift, so its own outline never lies across the body otherwise)
    const on = clamp((a.bk.pawN ?? 0) / 0.3, 0, 1);
    if (on < 0.01) return;
    const Lg = a.bk.legs.foreN;
    const shape = legShape(Lg);
    const reg = new Path2D();
    const top = [lerp(Lg.J[0], Lg.A[0], 0.45), lerp(Lg.J[1], Lg.A[1], 0.45)];
    tubeInto(reg, [top, Lg.A], [Lg.L.w[1] * 2.4, Lg.L.w[2] * 2.4]);
    ellPath(reg, Lg.paw, 2);
    ctx.save();
    // (only where it's over the body: elsewhere the leg itself already shows it)
    ctx.clip(reg);
    ctx.clip(bodyShape(a.bk));
    ctx.globalAlpha *= on;
    stroke(ctx, shape);
    drawLeg(ctx, a, 'fill', Lg);
    ctx.restore();
  }

  // The body: its two rounds as one shape, outlined only on its outer edge; lit from above and in front, the belly
  // in shade, a soft lit rim along its back, its haunch rounding out over the near hind leg seen side on, the cream
  // crescent on its chest.
  function bodyShape(sk) {
    const p = new Path2D();
    for (const b of sk.body) ellPath(p, b.e);
    return p;
  }
  function drawBody(ctx, a, mode) {
    const sk = a.bk;
    const V = sk.V;
    const shape = bodyShape(sk);
    if (mode === 'line') return stroke(ctx, shape);
    const L = V.P(sk.bp([4.5, -16.8, 0]));
    ctx.fillStyle = radial(ctx, L[0], L[1], 15.5, [[0, col(a, F.lt)], [0.42, col(a, F.base)], [0.8, col(a, mixHex(F.base, F.sh, 0.55))], [1, col(a, F.sh)]]);
    ctx.fill(shape);
    ctx.save();
    ctx.clip(shape);
    // the belly's shade, low between the legs
    const bl = V.P(sk.bp([-0.4, -6.6, 0]));
    ctx.fillStyle = radial(ctx, bl[0], bl[1] + 1, 7, [[0, rgba(F.sh, 0.75)], [0.55, rgba(F.sh, 0.35)], [1, rgba(F.sh, 0)]]);
    ctx.fillRect(bl[0] - 12, bl[1] - 10, 24, 20);
    // a soft rim of lit fur along its back
    for (const x of [-6.5, -3.5, -0.5, 2.5, 5.2]) {
      const q = V.P(sk.bp([x, x < 0 ? -16 : -16.8, 0]));
      ctx.fillStyle = radial(ctx, q[0], q[1], 3.2, [[0, rgba(F.tip, 0.45)], [1, rgba(F.tip, 0)]]);
      ctx.fillRect(q[0] - 4, q[1] - 4, 8, 8);
    }
    // its haunch, seen side on: lit round over the near thigh, a soft shade crease in front of it
    const side = V.c * V.c;
    if (side > 0.02) {
      const hc = V.P(sk.bp([-4.8, -12, 4]));
      ctx.fillStyle = radial(ctx, hc[0] - 0.6, hc[1] - 0.8, 4.6, [[0, rgba(F.lt, 0.55 * side)], [1, rgba(F.lt, 0)]]);
      ctx.fillRect(hc[0] - 6, hc[1] - 6, 12, 12);
      // (a soft shade in front of the haunch, where it rounds into the belly)
      const sc = V.P(sk.bp([-0.4, -9.6, 4.6]));
      ctx.fillStyle = radial(ctx, sc[0], sc[1], 2.6, [[0, rgba(F.sh, 0.4 * side)], [1, rgba(F.sh, 0)]]);
      ctx.fillRect(sc[0] - 3, sc[1] - 3, 6, 6);
    }
    // the cream crescent on its chest: on the chest's front, only the part of it facing us
    drawBib(ctx, a, sk);
    ctx.restore();
  }
  function drawBib(ctx, a, sk) {
    const V = sk.V;
    const [cx, cy, crx, cry, crz] = CHEST;
    // (a point on the chest's round: lon round from its front, lat down from its middle)
    const on = (lon, lat) => sk.bp([cx + crx * 1.01 * Math.cos(lat) * Math.cos(lon), cy + cry * 1.01 * Math.sin(lat), crz * (sk.zk ?? 1) * 1.01 * Math.cos(lat) * Math.sin(lon)]);
    const lo = Math.max(-1.05, -V.th + 0.12);
    if (lo >= 1.05) return;
    const up = [];
    const dn = [];
    for (let i = 0; i <= 14; i++) {
      const lon = lerp(lo, 1.05, i / 14);
      const k = lon / 1.05;
      // (a U, its middle low on the chest, its horns curving up toward the shoulders)
      const top = 0.36 - 0.46 * k * k;
      up.push(V.P(on(lon, top)));
      dn.push(V.P(on(lon, top + 0.3 * (1 - k * k) ** 0.7 + 0.015)));
    }
    const p = new Path2D();
    [...up, ...dn.reverse()].forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.closePath();
    const mid = V.P(on(0, 0.42));
    ctx.fillStyle = radial(ctx, mid[0], mid[1] - 1, 5.5, [[0, col(a, CR.lt)], [0.6, col(a, CR.base)], [1, col(a, CR.sh)]]);
    ctx.fill(p);
  }

  function drawTail(ctx, a, mode) {
    const t = a.bk.tail;
    const p = new Path2D();
    ellPath(p, t);
    if (mode === 'line') return stroke(ctx, p);
    ctx.fillStyle = radial(ctx, t[0] + 0.5, t[1] - 0.7, t[2] * 1.4, [[0, col(a, F.lt)], [0.6, col(a, F.base)], [1, col(a, F.sh)]]);
    ctx.fill(p);
  }

  // The head and its ears: painted pieces (head.js) in the head's frame, turned to face us by a.hpYaw.
  const headOpts = (a) => ({ yaw: a.hpYaw ?? FACE_YAW, face: a.hpFace?.name ?? 'calm', lid: a.hpFace?.lid ?? 0, grow: a.hpFace?.grow ?? 1, flash: flashOf(a), earF: a.bk?.earF ?? 0, earN: a.bk?.earN ?? 0, look: a.hpLook ?? null });
  const headBit = (which) => (ctx, a, mode) => drawHeadPart(ctx, which, mode, headOpts(a));

  // ---------- The parts, in drawing order ----------
  // (its legs all under its body, so each comes out from under it, in one fixed order: far hind, far fore, near hind,
  // near fore. That's furthest first seen side on; turning, the pairs that change depth never overlap on screen (a
  // near hind and a far fore are a body apart), and the near and far legs change places with the drawing's sides. A
  // fixed part each, so no part ever hands its leg to another mid-turn.)
  const legPart = (k) => (ctx, a, mode) => drawLeg(ctx, a, mode, a.bk.legs[k]);
  const live = (name, draw, head = false) => ({ name, draw, head });
  // (for the turn check, tests/turns.test.js: where each part is drawn and how wide, as a painted piece would tell
  // it. Its legs, tail, head and ears are drawn as they are seen from each side, never squeezed (kx 1); its body
  // really is shorter seen from the front, by its own width against its length, and says so.)
  const mark = (ctx, key, x, y, kx = 1) => {
    if (!PIECE_LOG.on || typeof ctx.getTransform !== 'function') return;
    const T = ctx.getTransform();
    PIECE_LOG.list.push({ pc: { key, box: [x - 1, y - 1, x + 1, y + 1] }, m: { a: T.a * kx, b: T.b * kx, c: T.c, d: T.d, e: T.a * x * (1 - kx) + T.e, f: T.b * x * (1 - kx) + T.f }, a: 0 });
  };
  const BODY_K = (2 * RUMP[4]) / (CHEST[0] + CHEST[2] - (RUMP[0] - RUMP[2]));
  const marks = {
    body: (ctx, a) => {
      const V = a.bk.V;
      const k = (c, s) => Math.sqrt(c * c + BODY_K * BODY_K * s * s);
      mark(ctx, 'hp:body', a.bk.piv[0], a.bk.piv[1], k(V.c, V.s) / k(Math.cos(VIEW.yaw0), Math.sin(VIEW.yaw0)));
    },
    tail: (ctx, a) => mark(ctx, 'hp:tail', a.bk.tail[0], a.bk.tail[1]),
    legs: (ctx, a) => {
      for (const Lg of Object.values(a.bk.legs)) mark(ctx, `hp:${Lg.L.hind ? 'hind' : 'fore'}:${Lg.L.side > 0 ? 'N' : 'F'}`, Lg.paw[0], Lg.paw[1]);
    },
    head: (ctx, a) => {
      mark(ctx, 'hp:head', 0, 0);
      const yaw = a.hpYaw ?? FACE_YAW;
      for (const far of [false, true]) {
        const e = earAt(far, yaw);
        mark(ctx, `hp:ear:${far ? 'F' : 'N'}`, e.x * HDRAW, e.y * HDRAW);
      }
    },
  };
  const marked = (name, draw, by) => (ctx, a, mode) => {
    draw(ctx, a, mode);
    if (mode === 'fill') by(ctx, a);
  };
  const seq = [
    live('tail', marked('tail', drawTail, marks.tail)),
    live('hindF', marked('legs', legPart('hindF'), marks.legs)),
    live('foreF', legPart('foreF')),
    live('hindN', legPart('hindN')),
    live('foreN', legPart('foreN')),
    live('body', marked('body', drawBody, marks.body)),
    live('pawUpN', drawPawOver),
    live('petalB', headBit('petalB'), true),
    live('head', marked('head', headBit('skull'), marks.head), true),
    live('earF', headBit('earF'), true),
    live('earN', headBit('earN'), true),
    live('face', headBit('face'), true),
    live('petal', headBit('petal'), true),
  ];
  const atOf = (p) => (p.head ? (S, a) => a.bk?.hp ?? [0, 0] : () => [0, 0]);
  const rotOf = (p) => (p.head ? (S, a) => a.bk?.ha ?? 0 : () => 0);
  // (bare joints for the checks and the studio: its body's middle, its near and far hind paws)
  const joints = [
    { name: 'torso', parent: null, at: (S, a) => a.bk?.piv ?? [0, 0], rot: (S, a) => (a.bk?.pitch ?? 0) * (a.bk?.V.c ?? 1), pivot: [0, 0] },
    { name: 'footN', parent: null, at: (S, a) => a.bk?.legs.hindN.paw ?? [0, 0], rot: (S, a) => (a.bk?.legs.hindN.roll ?? 0) * (a.bk?.V.c ?? 1), pivot: [0, 0] },
    { name: 'footF', parent: null, at: (S, a) => a.bk?.legs.hindF.paw ?? [0, 0], rot: (S, a) => (a.bk?.legs.hindF.roll ?? 0) * (a.bk?.V.c ?? 1), pivot: [0, 0] },
  ];
  const parts = [
    ...joints,
    // (shown/noLines: the part check (tools/partcheck.html) draws parts alone, hides them, or leaves the lines out)
    ...seq.map((p) => ({ name: p.name, parent: null, at: atOf(p), rot: rotOf(p), pivot: [0, 0], s: EMPTY, paint: (ctx, a) => shown(p.name) && !noLines() && p.draw(ctx, a, 'line') })),
    ...seq.map((p) => ({ name: `${p.name}~b`, parent: null, at: atOf(p), rot: rotOf(p), pivot: [0, 0], s: EMPTY, paint: (ctx, a) => shown(p.name) && p.draw(ctx, a, 'fill') })),
  ];

  const rig = makeRig({
    w: 48,
    h: Math.ceil(HONEYPAW_H * 1.4),
    soft: true,
    stride: GAIT.cycle,
    recover: 1.4,
    turn: 0.75,
    turnKick: { lift: 22 },
    // (a blow landing: knocked back a touch, its head thrown back, ears flattened; its moves snap as hard as an attack)
    kick: { x: -14, head: -70, ears: -5 },
    fast: ['x', 'lift', 'pitch', 'crouch', 'head', 'neck', 'roll', 'paw', 'pawF', 'pnx', 'pny', 'pnr', 'pfx', 'pfy', 'pfr'],
    fastNow: (m, a) => Boolean(m.act && HP_MOVES[m.act.name] && (a.now ?? 0) - m.act.at < 1.5),
    fx: (ctx, m, a) => drawFx(ctx, a, 'over'),
    springs: { x: [170, 21], lift: [170, 21], pitch: [170, 21], crouch: [170, 21], head: [150, 21], roll: [110, 16], look: [90, 15], ears: [170, 23], wag: [140, 12], neck: [130, 20], paw: [140, 19], pnx: [300, 26], pny: [300, 26], pnr: [260, 24], pawF: [140, 19], pfx: [300, 26], pfy: [300, 26], pfr: [260, 24] },
    walkStiff: { x: [400, 36], lift: [500, 44], pitch: [400, 38], head: [260, 28] },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const t = a.t + (m.uid % 7) * 1.1;
      // its stride's phase from the ground walked (never the clock): its steps stay on the ground
      const dt = a.dt > 0 ? a.dt : 0;
      const odo = (m.odo ?? 0) / (a.gaitScale ?? 1);
      const raw = dt > 0 ? Math.min(400, Math.abs(odo - (st.hpOdo ?? odo)) / dt) : st.hpV ?? 0;
      st.hpOdo = odo;
      st.hpV = (st.hpV ?? 0) + (raw - (st.hpV ?? 0)) * Math.min(1, dt * 5);
      // (the moment its drawing changes sides, facing us, its near and far legs change places: each takes the other's
      // step and the other's place on the ground, mirrored, so the paw that's up stays the one on that side and no
      // paw moves)
      if (st.hpSx !== undefined && st.hpSx !== a.turnSx) {
        st.hpU = ((st.hpU ?? 0) + 0.5) % 1;
        const pw = st.hpPaw;
        const mir = (P) => ({ ...P, X: -P.X, X0: -P.X0, st: P.st && { ...P.st, X: -P.st.X } });
        if (pw) for (const [n, f] of [['hindN', 'hindF'], ['foreN', 'foreF']]) if (pw[n] && pw[f]) [pw[n], pw[f]] = [mir(pw[f]), mir(pw[n])];
      }
      st.hpSx = a.turnSx;
      // Its planted paws stay where they were set down, moved back under it by exactly the ground it covered; a lifted
      // one swings a stride ahead. Turning round mid-walk it never walks backwards (the game holds it where it is till
      // its drawing faces us: world/mobs.js turnAndEase): meanwhile it steps round on the spot, little steps that go
      // nowhere, about two and a half a second; facing us, shorter quicker steps (never steps faded out: they'd skate).
      const trv = Math.abs(odo - (st.hpOdo0 ?? odo));
      st.hpTravel = trv > 6 ? 0 : trv;
      st.hpOdo0 = odo;
      const kT = lerp(1, 0.55, bodyTurnOf(a));
      const duWalk = st.hpTravel / (GAIT.cycle * kT);
      const duTurn = a.moving ? dt * 2.5 * ss(clamp((a.turnF ?? 0) / 0.25, 0, 1)) : 0;
      const duOn = Math.max(duWalk, duTurn);
      // (how far its lifted paw reaches: a stride walking, its own place stepping round on the spot)
      st.hpRk = (st.hpRk ?? 1) + ((duOn > 1e-6 ? duWalk / duOn : 1) - (st.hpRk ?? 1)) * Math.min(1, dt * 12);
      st.hpU = ((st.hpU ?? 0) + duOn) % 1;
      const speed = (m.def?.speed ?? 0) / (a.gaitScale ?? 1);
      a.gait = { run: 0, v: st.hpV, walkSpeed: speed, k: 1, cadence: st.hpV / GAIT.cycle };
      // standing about: breathing, a slow look round now and then, a little head tilt, each ear twitching alone
      const rnd = (n) => {
        const q = Math.sin(n * 12.9898 + (m.uid % 97) * 78.233) * 43758.5453;
        return q - Math.floor(q);
      };
      const blk = Math.floor(t / 4.5);
      const turn = ss(((t / 4.5) % 1) / 0.22);
      const look = lerp(rnd(blk - 1), rnd(blk), turn) * 2 - 1;
      const tilt = lerp(rnd(blk + 40), rnd(blk + 41), turn) > 0.7 ? 1 : 0;
      const hold = (x, a0, a1, b0, b1) => (x < a0 || x > b1 ? 0 : x < a1 ? ss((x - a0) / (a1 - a0)) : x < b0 ? 1 : 1 - ss((x - b0) / (b1 - b0)));
      a.hpTwitch = [hold(t % 4.3, 2, 2.05, 2.1, 2.3), hold(t % 5.9, 3.1, 3.15, 3.2, 3.4)];
      const breath = Math.sin(t * 1.5);
      st.hpBreath = 0.018 * breath * (1 - (a.walkW ?? 0));
      const u0 = st.hpU ?? 0;
      // (its weight shifting from paw to paw now and then as it stands; walking, its head swings a little toward you
      // and away with its amble, just after its shoulders, and its stub tail flicks on its own beat, behind its hips)
      const idle = { x: Math.sin(t * 0.83) * 0.22, lift: -breath * 0.12, pitch: 0, crouch: 0, head: look * 3 + breath * 0.5, roll: tilt * 8 * Math.sign(look || 1), look: look * 0.1, ears: 0.15, wag: Math.sin(t * 2.2) * 0.25, neck: 0, paw: 0, ...PAWS0 };
      const walk = { x: 0, lift: 0, pitch: 1.5, crouch: 0.05, head: 2.5, roll: 0, look: 0.05 * Math.sin(TAU * (u0 - 0.33)), ears: 0.05, wag: Math.sin(TAU * (u0 - 0.15)) * 0.6 + Math.sin(TAU * 2 * (u0 - 0.2)) * 0.2, neck: 0.12, paw: 0, ...PAWS0 };
      const w = a.walkW ?? 0;
      const out = {};
      for (const c of CH) out[c] = idle[c] * (1 - w) + walk[c] * w;

      // ---- Its acting ----
      // Standing about, now and then one of its own little moments, each timed to itself: licking the honey off its
      // paw; sniffing a smell on the air, then a blossom at its feet; a big yawn and a shake. Walking, now and then a
      // glance up at you, or its nose down along the ground. All of it fades as it walks off, turns round or is hit.
      const tf = a.turnF ?? 0;
      st.hpShake = [0, 0];
      const mvNow = m.hp > 0 ? moveOf(m, a, st) : null;
      const braced = m.braceUntil > (a.now ?? 0) && m.hp > 0;
      const calmOK = m.hp > 0 && !mvNow && !braced && !a.ph?.atk && (a.hurtAgo ?? 9) > 0.6 && !m.faceTest;
      const still = calmOK ? (1 - w) * (1 - tf) : 0;
      const going = calmOK ? w * (1 - tf) : 0;
      const add = (k, d) => (out[k] += d);
      let face = null;
      let faceW = 0;
      const eye = [0, 0];
      let nib = 0;
      let actW = 0;
      const ib = Math.floor(t / 7);
      const sA = t - ib * 7 - 2.2;
      const ACTS = ['lick', 'sniff', 'yawn', 'lick', 'sniff'];
      const act = rnd(ib + 300) < 0.15 ? null : ACTS[Math.floor(rnd(ib + 200) * ACTS.length)];
      if (still > 0.001 && act === 'lick') {
        // honey on its paw: it lifts the sticky paw and looks at it ("oh!"), shakes it, sets it down, licks its lips
        // and squints, pleased
        const eL = hold(sA, 0, 0.45, 1.9, 2.4) * still;
        const eM = hold(sA, 2.2, 2.5, 3.2, 3.6) * still;
        const shk = hold(sA, 1.0, 1.1, 1.75, 1.9) * still;
        add('x', -0.45 * eL);
        add('pitch', -2 * eL);
        add('head', 12 * eL - 4 * eM);
        add('neck', 0.35 * eL);
        add('look', 0.08 * eL + 0.06 * eM);
        add('ears', -0.15 * eL + 0.25 * Math.sin(TAU * 7 * sA) * shk);
        add('wag', Math.sin(t * 7) * 0.5 * eM);
        out.paw = hold(sA, 0.1, 0.55, 1.95, 2.45) * still;
        st.hpShake = [0.7 * Math.sin(TAU * 7 * sA) * shk, 0.45 * Math.sin(TAU * 7 * sA + 1.3) * shk];
        eye[0] += 0.3 * eL;
        eye[1] += 0.75 * eL;
        if (sA > 0.55 && sA < 1.1) (face = 'wide'), (faceW = eL);
        else if (sA > 2.35 && sA < 3.2) (face = 'lick'), (faceW = eM);
        else if (sA >= 3.2 && sA < 3.6) (face = 'happy'), (faceW = still);
        actW = Math.max(eL, eM);
      } else if (still > 0.001 && act === 'sniff') {
        // a smell on the air: nose up, little sniffs, ears forward; then down to a blossom at its feet; pleased
        const eA = hold(sA, 0, 0.35, 1.1, 1.5) * still;
        const eB = hold(sA, 1.25, 1.75, 2.55, 3.05) * still;
        add('head', -9 * eA + 22 * eB);
        add('neck', 1.0 * eB);
        add('crouch', 0.18 * eB);
        add('pitch', 2 * eB);
        add('look', 0.05 * eA);
        add('ears', 0.35 * eA + 0.15 * eB);
        add('wag', Math.sin(t * 9) * 0.8 * hold(sA, 2.5, 2.7, 3.2, 3.5) * still);
        nib = 2.2 * Math.sin(TAU * 4.5 * sA) * (hold(sA, 0.35, 0.45, 1.05, 1.15) + hold(sA, 1.75, 1.85, 2.45, 2.55)) * still;
        eye[1] += -0.35 * eA + 0.7 * eB;
        eye[0] += 0.2 * eB;
        if ((sA > 0.3 && sA < 1.2) || (sA > 1.6 && sA < 2.6)) (face = 'sniff'), (faceW = Math.max(eA, eB));
        else if (sA >= 2.75 && sA < 3.15) (face = 'happy'), (faceW = still);
        actW = Math.max(eA, eB);
      } else if (still > 0.001 && act === 'yawn') {
        // a big yawn, head up, ears back; then a shake from its ears down, ears flopping
        const e = hold(sA, 0, 0.45, 1.6, 2.0) * still;
        const sh = hold(sA, 1.9, 2.0, 2.55, 2.9) * still;
        add('head', -20 * e);
        add('pitch', -3 * e);
        add('ears', -0.7 * e);
        add('roll', 10 * Math.sin(TAU * 2.2 * (sA - 1.9)) * sh);
        if (sA > 0.35 && sA < 1.65) (face = 'yawn'), (faceW = e);
        actW = Math.max(e, sh);
      }
      // (the look round as it stands gives way to its acting)
      out.look -= look * 0.1 * (1 - w) * actW;
      out.roll -= tilt * 8 * Math.sign(look || 1) * (1 - w) * actW;
      eye[0] += -look * 0.45 * (1 - w) * (1 - actW) * (calmOK ? 1 : 0);
      const wb = Math.floor(t / 5.5);
      const sW = t - wb * 5.5 - 1.5;
      if (going > 0.001 && rnd(wb + 500) < 0.5) {
        // walking: a glance up at you, a happy squint, and on
        const e = hold(sW, 0, 0.3, 1.0, 1.3) * going;
        add('look', 0.2 * e);
        add('head', -3 * e);
        add('ears', 0.2 * e);
        eye[0] += -0.75 * e;
        eye[1] += -0.1 * e;
        if (sW > 0.45 && sW < 0.8) (face = 'happy'), (faceW = going);
      } else if (going > 0.001) {
        // walking: its nose down along the ground for a few steps, sniffing
        const e = hold(sW, 0, 0.35, 1.0, 1.4) * going;
        add('head', 10 * e);
        add('neck', 0.45 * e);
        eye[0] += 0.2 * e;
        eye[1] += 0.6 * e;
        nib += 1.6 * Math.sin(TAU * 4.5 * sW) * hold(sW, 0.35, 0.45, 0.95, 1.05) * going;
        if (sW > 0.35 && sW < 1.05) (face = 'sniff'), (faceW = e);
      }
      // Turning round: its ears prick up as it comes round, its eyes going the new way before its head, its head
      // before its body (under), and a blink as it faces you.
      add('ears', 0.3 * tf);
      const first = (a.turnSx ?? 1) !== (a.flip ? -1 : 1);
      eye[0] += (first ? -0.7 : 0.7) * ss(clamp(tf / 0.5, 0, 1));
      // (its face round to you mid-turn: a cheerful look at you, eyes on you a moment, mouth open in a smile, and a
      // little dip as it turns. The player 2026-12-12, of a turn facing us: "it looks so distrusting". As its body
      // swings through at the middle its paws plant wider and it rounds out, so even then it's a plump little cub)
      const spl = ss(clamp((tf - 0.35) / 0.55, 0, 1));
      if (calmOK && spl > 0.5 && faceW <= 0.5) (face = 'beam'), (faceW = 1);
      if (calmOK) eye[0] *= 1 - 0.75 * spl;
      add('crouch', 0.25 * spl);
      st.hpSpl = ss(clamp((bodyTurnOf(a) - 0.3) / 0.6, 0, 1));
      // In a fight: its move; a flinch from a blow (back a touch, head thrown back, ears flat); braced after a string of
      // blows (planted, head down, ears back, determined: world/mobs.js BRACE)
      let mvFace = null;
      if (mvNow) {
        const mv = HP_MOVES[mvNow.name];
        const r = mv.at(mvNow.T, t);
        for (const [k, v] of Object.entries(r.add ?? {})) add(k, v);
        for (const [k, v] of Object.entries(r.set ?? {})) out[k] = v;
        st.hpShake = r.shake ?? [0, 0];
        mvFace = r.face ?? null;
        eye[0] = r.eye?.[0] ?? 0;
        eye[1] = r.eye?.[1] ?? 0;
        for (const [et, kind] of mv.ev ?? []) {
          const id = `${mvNow.key}:${kind}`;
          if (mvNow.T >= et && mvNow.T < et + 0.3 && st.hpEvId !== id) (st.hpEvId = id), (st.hpEvQ ??= []).push(kind);
        }
      }
      const hurtA = a.hurtAgo ?? 9;
      if (m.hp > 0 && hurtA < 0.5) {
        const e = env(hurtA, 0, 0.03, 0.1, 0.45) * (braced ? 0.2 : 1);
        add('x', -1.0 * e);
        add('pitch', -5 * e);
        add('head', -7 * e);
        add('ears', -0.8 * e);
        add('crouch', 0.15 * e);
      }
      if (braced) {
        add('crouch', 0.35);
        add('x', -0.3);
        add('pitch', 3);
        add('head', 7);
        add('ears', -0.45);
      }
      st.hpAct = { face: faceW > 0.5 ? face : null, eye, nib, first, mvFace, braced };
      if (m.hp <= 0) Object.assign(out, { crouch: 1, head: 14, ears: -1, pitch: 4, paw: 0, neck: 0 });
      return out;
    },
    under: (ctx, m, a, S) => {
      S.breath = a.mo.rig?.hpBreath ?? 0;
      S.nib = a.mo.rig?.hpAct?.nib ?? 0;
      S.shake = a.mo.rig?.hpShake ?? [0, 0];
      a.bk = skeleton(S, a);
      // (what its moves leave behind, placed where its paws and head are as they happen)
      const sq = a.mo.rig?.hpEvQ;
      if (sq?.length) {
        const fxs = (a.mo.rig.hpFx ??= []);
        const pN = a.bk.legs.foreN.paw;
        const pF = a.bk.legs.foreF.paw;
        for (const kind of sq) {
          const seed = ((a.now ?? 0) * 7.13) % 97;
          if (kind === 'splat') fxs.push({ kind, t0: a.now ?? 0, x: pN[0], y: pN[1] + PAW.h * 0.5, seed });
          if (kind === 'puff') fxs.push({ kind, t0: a.now ?? 0, x: a.bk.mouth[0] + 4, y: a.bk.hp[1] + 2, seed });
          if (kind === 'thump') fxs.push({ kind, t0: a.now ?? 0, x: (pN[0] + pF[0]) / 2, y: Math.max(pN[1], pF[1]) + PAW.h * 0.5, seed });
        }
        sq.length = 0;
      }
      drawFx(ctx, a, 'under');
      // its face: the mood's face, blinking, switched the face kit's way (lids close, then the shut drawing swaps in)
      const st = a.mo.rig;
      const act = st.hpAct ?? {};
      const mood = m.hp <= 0 ? 'dizzy' : (a.hurtAgo ?? 9) < 0.45 && !act.braced ? 'hurt' : act.mvFace ?? (act.braced || a.ph?.atk ? 'focus' : a.mood === 'happy' ? 'happy' : a.mood === 'sleepy' ? 'asleep' : 'calm');
      const want = m.faceTest ?? (mood === 'calm' && act.face ? act.face : mood);
      const tf = a.turnF ?? 0;
      // (a quick blink as it comes round to face you, once a turn)
      if (tf > 0.85 && !st.hpTurnBlink) (st.hpTurnBlink = true), (st.bkNext = Math.min(st.bkNext ?? 1e9, a.now ?? a.t ?? 0));
      if (tf < 0.3) st.hpTurnBlink = false;
      const blink = !m.faceTest && ['calm', 'focus', 'sleepy', 'sniff', 'beam'].includes(want) ? blinker(st, a) : 0;
      a.hpFace = faceSwitch(st, want, a.dt ?? 0, FACE_TABLE, { blink, blinkFace: 'blink' });
      // (where its eyes look: quick, ahead of its head)
      const dtE = Math.min(0.05, Math.max(0, a.dt ?? 0));
      const L = (st.hpLook ??= [0, 0]);
      for (const i of [0, 1]) L[i] += ((act.eye?.[i] ?? 0) - L[i]) * Math.min(1, dtE * 16);
      a.hpLook = L;
      // (its face comes round to face us as it turns, ahead of its body: coming round toward you first, then
      // round to its new side first; looking about a little as it stands)
      const hf = act.first ? Math.min(1, tf * 1.3) : clamp((tf - 0.22) / 0.78, 0, 1);
      a.hpYaw = (FACE_YAW + S.look) * (1 - hf);
    },
    parts,
  });
  // (a still for the Monster Book: the body and the head at rest, plain)
  const still = () => ({ w: 48, h: Math.ceil(HONEYPAW_H * 1.4), res: 3, shapes: [E(22, HONEYPAW_H * 1.4 - 9.4, 9.5, 5.2, F.base), E(31, HONEYPAW_H * 1.4 - 18.2, 7.8, 7.4, F.base)] });
  return { rig, still };
}

const R0 = honeyRig();
export const HONEYPAW_RIG = R0.rig;
export const HONEYPAW_STILL = R0.still;
export const HONEYPAW_GAIT = GAIT;
