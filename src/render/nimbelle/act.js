// Nimbelle's act (step 3, the player: "Yes, step 3"): her idle, her moods, her glide and her turn, all on her own
// carried clocks, eased in and out, a light bounce only.
//   sulky drizzle  her rest: hanging in the air under her umbrella, pouting, a few drops falling from her cloud. Every
//                  so often she acts it out: twirls her umbrella, bored; peeks out from under it at the sky with a hand
//                  out to feel for rain, then sighs; huffs, chin up and away, a fist on her hip, her cloud spitting
//  stormy         fighting or hit: her hair rolls over slate, a little thundercloud gathers over her umbrella and rains
//                  on it (a soft flicker inside, never a bolt), her drizzle pours, she glares (no anger marks)
//  beaten         the storm clears, her rain stops, a rainbow arcs up out of her cloud, a shy smile
//  glide          unhurried, leaning into it a little, her umbrella tipped into the wind, her drizzle left behind
//  turn           through a front view (render/mobs/turnkit.js): square to us, both hands meeting on the shaft
import { frontPose, midSwing, turnHold } from '../mobs/turnkit.js';
import { nimbelleMoves } from './moves.js';

const TAU = Math.PI * 2;
const sm01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// (a moment's weight at u seconds into it, `dur` long: eased in over `rin`, held, eased out over `rout`)
const env = (u, dur, rin = 0.5, rout = 0.55) => sm01(u / rin) * sm01((dur - u) / rout);
const toward = (v, to, step) => (v < to ? Math.min(to, v + step) : Math.max(to, v - step));
const mixIn = (out, k, v, w) => (out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w);
// Her arms are written by their jobs, not their sides: T her umbrella hand, R her other hand. Which side each is on
// changes with every turn; they stay the same hands of hers (the umbrella never changes hands).
export const other = (X) => (X === 'F' ? 'N' : 'F');
const mixArm = (out, X, vals, w) => {
  for (const [c, v] of Object.entries(vals)) mixIn(out, c + X, v, w);
};
const addArm = (out, X, vals, w) => {
  for (const [c, v] of Object.entries(vals)) out[c + X] = (out[c + X] ?? 0) + v * w;
};

// her umbrella held up beside her, leaning over her head; her other hand hanging soft at her side. Each the same on
// screen whichever way she faces (her umbrella never changes hands, so facing the other way it's her far hand that
// holds it, up behind her shoulder): each side's pose fitted to the other's on the rig's own marks, so nothing moves
// as she turns but her body
export const HOLD = { N: { sh: -42, el: -112, hw: 6, shrug: 2 }, F: { sh: 50, el: 94, hw: 6, shrug: 2 } };
export const REST = { N: { sh: 10, el: -42, hw: 6 }, F: { sh: -8, el: 46, hw: 6 } };
// her umbrella's lean at rest (radians from straight up, on screen: + to the right; it's held on the right whichever
// way she faces): tipped over her head
const UMB_ANG = -0.34;
// her body at rest: upright (the head check's posture test), her head tipped just a touch, sulking
const STANCE = { chest: -0.6, head: 0.6, neckR: 0.4 };

// ---------- her turn ----------
export const TURN = 0.42;
// (facing us: upright and square, her umbrella held up straight beside her head, her other hand down at her side)
export const FRONT = { x: 0, tilt: 0, pelvis: 0, waist: 0, chest: 0, neckR: 0, head: 0, shrugN: 0, shrugF: 0, reachN: 0, reachF: 0, drop: 0, turnC: 0, turnP: 0 };
// (her arms facing us, by their jobs: each job's pose on either side the mirror of the other, so as her drawing changes
// sides (and her umbrella hand with it, tests/turns.test.js) each hand is just where it was: fitted on the rig's own
// marks, within half a unit)
const FRONT_ARMS = {
  hold: { N: { sh: -40, el: -170, hw: 0 }, F: { sh: 45, el: 143, hw: 0 } },
  rest: { N: { sh: -20, el: 50, hw: 0 }, F: { sh: 25, el: -58, hw: 0 } },
};
function turnAct(a, out, T) {
  const S = (a.mo.nbT ??= {});
  const f = frontPose(out, a, FRONT);
  if (f > 0) {
    mixArm(out, T, FRONT_ARMS.hold[T], f);
    mixArm(out, other(T), FRONT_ARMS.rest[other(T)], f);
  }
  if (f > 0) {
    const mid = midSwing(f);
    // (a small lift on the way round, her chin up; her umbrella brought upright)
    out.lift = (out.lift ?? 0) + 0.01 * mid;
    out.head -= 3 * mid;
  }
  S.hold = turnHold(S, a, 0.3);
  if (a.mo.rig) a.mo.rig.fbSnap = f > 0;
  return f;
}

// ---------- her idle moments, one after another on their own carried clock (running only while she's at ease) ----------
const MOMENTS = [['rest', 1.4], ['twirl', 3], ['rest', 2], ['peek', 3.8], ['rest', 1.8], ['huff', 2.8]];
const CYCLE = MOMENTS.reduce((t, [, d]) => t + d, 0);
function momentAt(c) {
  let u = ((c % CYCLE) + CYCLE) % CYCLE;
  for (const [what, dur] of MOMENTS) {
    if (u < dur) return { what, u, dur };
    u -= dur;
  }
  return { what: 'rest', u: 0, dur: 1 };
}

// (the studio's close-ups show one of her moments or moods by name on m.faceTest (tools/studio/plugins/anim.js
// render1's `face`): a moment held at a point in it, a mood held on)
const PIN = { twirl: ['twirl', 1.5], peek: ['peek', 1.6], sigh: ['peek', 3.15], huff: ['huff', 1.1] };
const PIN_AT = Object.fromEntries(Object.entries(PIN).map(([k, [what, u]]) => {
  let t = 0;
  for (const [w, d] of MOMENTS) {
    if (w === what) break;
    t += d;
  }
  return [k, t + u];
}));
const MOOD_TESTS = new Set(['stormy', 'beaten', ...Object.keys(PIN)]);
// (her phase 2 and 3 casts: shown stormy on the studio's sheets, as she is when she casts them)
const STORMY_CASTS = new Set(['spin', 'beads', 'grumble', 'burst', 'tip']);

// Her act this frame: her pose into `out`, her face into q, her umbrella, rain, storm and rainbow into a.nbw; returns
// her hands' shapes { N, F }. m.moodTest (or the studio's m.faceTest): a check asking for a mood ('stormy', 'beaten')
// or a moment.
export function nimbelleAct(m, a, out, q) {
  const S = (a.mo.nbA ??= {});
  const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
  const nw = a.nbw;
  const now = a.now ?? 0;
  const T = a.nbHold ?? 'N';
  const R = other(T);
  const hands = { [T]: 'grip', [R]: 'rest' };
  // (the studio's sheets ask for a cast by face, 'cast-<id>-<seconds>' ('-r<seconds>' into its release, '-m<seconds>'
  // before a swipe's strike; ending '-L' facing left): a name a picture's file can carry)
  if (typeof m.faceTest === 'string' && m.faceTest.startsWith('cast-')) {
    const [, id, at = '0', L] = m.faceTest.split('-');
    m.castTest = `${id}@${at.startsWith('r') ? 'rel:' + at.slice(1) : at.startsWith('m') ? '-' + at.slice(1) : at}`;
    if (L === 'L') m.dir = m.heading = -1;
  }
  const castId = typeof m.castTest === 'string' ? m.castTest.split('@')[0] : null;
  const test = m.moodTest ?? (MOOD_TESTS.has(m.faceTest) ? m.faceTest : castId && STORMY_CASTS.has(castId) ? 'stormy' : null);
  const alive = m.hp > 0 && test !== 'beaten';
  const walkW = a.walkW ?? 0;
  const still = 1 - walkW;
  const ha = a.hurtAgo ?? 9;
  // (the way she faces: for what leans with her travel or her flinch)
  const sx = a.flip ? -1 : 1;

  // her arms by their jobs, over the base's (gliding too: the spirit's reaching glide is hers no longer)
  mixArm(out, T, HOLD[T], 1);
  mixArm(out, R, REST[R], 1);
  for (const [k, v] of Object.entries(STANCE)) out[k] = (out[k] ?? 0) + v * still;
  // her breathing: a slow rise and fall, her umbrella swaying with it
  S.br = ((S.br ?? 0) + dt * 0.24) % 1;
  const br = Math.sin(S.br * TAU);
  out.chest += 0.5 * br;
  out.lift = (out.lift ?? 0) + 0.003 * br;
  let ang = UMB_ANG + 0.04 * Math.sin(S.br * TAU + 0.8);
  let face = 'sulky';
  let rain = 0;
  let spinGoal = 0;

  // ---------- her moods ----------
  // (in her fight (world/nimbelle.js, m.rot): a sulky drizzle through phase 1, stormy from phase 2 on (her Grumble rolls
  // it in early). Anywhere else: stormy while she fights or smarts from a hit. Rolling in over half a second, clearing
  // slower.)
  const rot = m.rot && m.rot.phase >= 0 ? m.rot : null;
  const engaged = Boolean(rot) || (m.aggroUntil ?? -99) > now || Boolean(m.cast) || (m.windup ?? 0) > 0 || m.state === 'attack' || Boolean(castId);
  const fighting = alive && (test === 'stormy' || (rot ? rot.phase >= 1 || m.castPose === 'grumble' : !castId && ((m.aggroUntil ?? -99) > now || ha < 2 || (m.windup ?? 0) > 0 || m.state === 'attack')));
  S.storm = toward(S.storm ?? 0, fighting ? 1 : 0, dt / (fighting ? 0.55 : alive ? 1.6 : 0.4));
  const storm = sm01(S.storm);
  // (beaten: how long ago)
  if (!alive) S.deadAt ??= now;
  else S.deadAt = undefined;
  const dead = alive ? -1 : now - S.deadAt;

  // ---------- her moments, at ease only ----------
  const ease = sm01((ha - 0.3) / 0.6);
  const calm = still * ease * (1 - storm) * (alive ? 1 : 0) * (engaged && !PIN_AT[test] ? 0 : 1);
  S.clock = PIN_AT[test] ?? (S.clock ?? 0) + dt * calm;
  const mo = momentAt(S.clock);
  const w = env(mo.u, mo.dur) * calm;
  if (w > 0.001) {
    const u = mo.u;
    if (mo.what === 'twirl') {
      // bored: rolling the shaft in her fingers, the canopy spinning round; her head tipped back, watching it go round
      spinGoal = 0.6 * w;
      // (held a little out from her, to watch it spin: the shaft off her curls)
      ang += 0.12 * w;
      addArm(out, T, { hw: 5 * Math.sin(u * TAU * 0.6) }, w);
      out.neckR -= 2.4 * w;
      if (w > 0.5) face = 'glum';
    } else if (mo.what === 'peek') {
      // peeking out from under it at the sky, tipping it back, her eyes rolled up; then a long sigh
      const up = sm01((u - 0.3) / 0.6) * sm01((2.7 - u) / 0.45);
      const sg = sm01((u - 2.6) / 0.35) * sm01((mo.dur - u) / 0.5);
      out.head -= 12 * up * w;
      out.chest -= 2 * up * w;
      ang -= 0.16 * up * w;
      out.head += 5 * sg * w;
      out.shrugN -= 2 * sg * w;
      out.shrugF -= 2 * sg * w;
      out.lift -= 0.006 * sg * w;
      if (w > 0.5) face = sg > 0.35 ? 'sigh' : up > 0.4 ? 'skyward' : 'sulky';
    } else if (mo.what === 'huff') {
      // a huff: chin up and away, a shrug, her free arm stiff and straight down at her side, a fist; her cloud spits a
      // few extra drops
      const hm = sm01((u - 0.2) / 0.3) * sm01((2.3 - u) / 0.45);
      const pv = u > 0.35 ? Math.exp(-(u - 0.35) * 6) * Math.sin((u - 0.35) * 11) : 0;
      out.head -= 7 * hm * w;
      out.neckR -= 6 * hm * w;
      out.chest -= 1 * hm * w;
      out.shrugN += 2.4 * pv * w;
      out.shrugF += 2.4 * pv * w;
      mixArm(out, R, { sh: 6, el: 6, hw: -12 }, hm * w);
      if (hm * w > 0.3) hands[R] = 'grip';
      rain = Math.max(rain, sm01((u - 0.35) / 0.2) * sm01((1.6 - u) / 0.5) * w);
    }
  }

  // ---------- stormy ----------
  if (storm > 0.001) {
    // shoulders up, glaring out from under her umbrella, her free hand a fist, her umbrella shaking a little
    out.shrugN += 2 * storm;
    out.shrugF += 2 * storm;
    out.chest += 1.2 * storm;
    out.head += 2 * storm;
    addArm(out, R, { el: 22 }, storm);
    ang += 0.035 * Math.sin(now * 17) * storm + 0.06 * storm;
    rain = Math.max(rain, storm);
    if (storm > 0.5) {
      face = 'stormy';
      hands[R] = 'grip';
    }
  }
  // her thunder's clocks: the cloud's bob, and a flicker every few seconds
  a.mo.nbStormPh = ((a.mo.nbStormPh ?? 0) + dt * 0.45) % 1;
  a.mo.nbFlashPh = ((a.mo.nbFlashPh ?? 0) + dt) % 2.7;

  // ---------- gliding ----------
  if (walkW > 0) {
    // upright and unhurried, leaning into it only a little, her umbrella tipped forward into the wind
    out.tilt = (out.tilt ?? 0) * (1 - walkW) + 3.5 * walkW;
    out.head -= 2 * walkW;
    ang += 0.24 * walkW * sx;
  }

  // ---------- a flinch ----------
  if (alive && ha < 0.5) {
    const p = sm01(ha / 0.07) * (1 - sm01((ha - 0.07) / 0.42));
    out.tilt -= 6 * p;
    out.head -= 10 * p;
    out.chest -= 3 * p;
    out.x = (out.x ?? 0) - 0.02 * p;
    out.shrugN += 3 * p;
    out.shrugF += 3 * p;
    ang -= 0.32 * p * sx;
    addArm(out, R, { sh: 20, el: 30 }, p);
    if (ha < 0.28) face = 'hurt';
  }

  // ---------- phase 1: her drizzle ----------
  if (alive && engaged && storm < 1) rain = Math.max(rain, 0.55 * (1 - storm));

  // ---------- her casts and her close swipes (moves.js), over all of that ----------
  nw.umb.shed = null;
  nw.flashForce = 0;
  let open = 1;
  const mv = alive ? nimbelleMoves(m, a, out, T) : null;
  if (mv) {
    const u = mv.u ?? {};
    const W = Math.max(1e-3, mv.w);
    const uw = clamp(u.uw ?? 0, 0, 1);
    if (uw > 0) ang += (sx * ((u.ua ?? 0) / W) - ang) * uw;
    open = 1 - clamp(u.uo ?? 0, 0, 1);
    spinGoal = Math.max(spinGoal, u.us ?? 0);
    if (mv.face && mv.w > 0.5) face = mv.face;
    if (mv.hands?.T && mv.w > 0.3) hands[T] = mv.hands.T;
    if (mv.hands?.R && mv.w > 0.3) hands[R] = mv.hands.R;
    if (mv.shedAt != null && mv.shedAt < 0.9) nw.umb.shed = mv.shedAt;
    if (mv.flashAt != null && mv.flashAt < 0.7) nw.flashForce = 1 - mv.flashAt / 0.7;
  }

  // ---------- beaten ----------
  let bow = 0;
  let dry = 0;
  if (!alive) {
    const t = dead;
    // a start, then she lets the storm go: her umbrella lowered and tipped aside, her head tipped shyly, sinking a little
    const st = sm01(t / 0.08) * (1 - sm01((t - 0.1) / 0.2));
    const lo = sm01((t - 0.08) / 0.35);
    out.head -= 6 * st;
    mixArm(out, T, { sh: -26, el: -64, hw: 4 }, lo);
    ang += 0.5 * lo;
    out.head += 6 * lo;
    out.neckR += 5 * lo;
    out.lift -= 0.014 * lo;
    face = t < 0.14 ? 'surprised' : 'shy';
    hands[R] = 'relaxed';
    // (quick: the game lets her fade away about half a second after)
    bow = sm01((t - 0.04) / 0.36);
    dry = sm01((t - 0.02) / 0.25);
  }

  // ---------- turning round ----------
  const f = turnAct(a, out, T);
  q.front = f;

  // her umbrella's spin, eased up and down (carried, never jumping); its furl
  S.spinV = toward(S.spinV ?? 0, spinGoal, dt * Math.max(1.2, spinGoal * 1.4));
  nw.umb.spin = ((nw.umb.spin ?? 0) + S.spinV * dt) % 1;
  // (its lean on screen, and its furl, each on a stiff critically damped spring: a fast swing stays fast, but nothing
  // can jump in a frame, a close swipe's squeezed wind-up included (the jitter probe, 2026-12-12); the umbrella's
  // painter turns it with her drawing)
  const spring = (key, goal, om) => {
    const st = (S[key] ??= { x: goal, v: 0 });
    if (a.nbSwapped || dt <= 0) return st.x;
    st.v += (om * om * (goal - st.x) - 2 * om * st.v) * dt;
    st.x += st.v * dt;
    return st.x;
  };
  nw.umb.ang = spring('angS', ang, 24);
  nw.umb.open = clamp(spring('openS', open, 26), 0, 1);
  nw.rain = rain;
  nw.storm = alive ? storm : storm * (1 - sm01(dead / 0.4));
  nw.bow = bow;
  nw.dry = dry;
  nw.slant = walkW;
  q.storm = nw.storm;
  if (m.faceTest && !MOOD_TESTS.has(m.faceTest)) face = m.faceTest;
  q.face = face;
  return hands;
}
