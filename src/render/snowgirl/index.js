// The new Snow Girl (2026-12-11, the full remake; the player: "scrap both ... and remake them from scratch", "Same
// characters, new build"): Frozen Peak's little snow girl, the summer room's playground hers. Built the way Lady Fubuki
// and the new Yuki-onna were: her own dressed copy of the blank bases' rig (rig.js) on the kid build (the kid base,
// render/mobs/blankbase.js, read only), her head painted in head.js (picked by the player: "hair b eye a", the pixie
// cut and the frozen-pond eyes), her clothes and shaved ice in outfit.js, her hands in hands.js, her attacks, flinches
// and fall in moves.js (the player: "Yes, do her moves"). Built as a studio-only `snowgirl2` and
// swapped in for the old Snow Girl on 2026-12-11 (the player: "Yes, swap her in"; the old build is in
// tv-archive/snowgirl-old-2026-12-11).
import { dressRig } from './rig.js';
import { drawHeadBack, drawHeadFront } from './head.js';
import { PARTVIEW, shown } from '../partview.js';
import { PIECE_LOG } from '../bossart/kit.js';
import { makeOutfit } from './outfit.js';
import { makeHands, blendShape } from './hands.js';
import { frontPose, midSwing, turnHold } from '../mobs/turnkit.js';
import { snowMoves, EAT } from './moves.js';

const L = {
  ink: '#b0868e',
  skin: ['#fffbf8', '#fff0ea', '#f6d8ce', '#e2b2a6'],
};
const INK = L.ink;
// (her outline, in the rig's own pixels: as fine as her painted head's lines, about 0.4 there, so body, clothes and head
// read as one drawing)
const LW = 0.55;
const W = makeOutfit({ ink: INK, lw: LW });
// (her hands are drawn in the rig's own space, smaller than the kid units the clothes use: a fine line)
const HANDS = makeHands({ ink: INK, lw: LW * 0.6, skin: { lt: L.skin[0], base: L.skin[1], sh: L.skin[2], deep: L.skin[3] } });

function enter(ctx, a, D, bone) {
  D.frame(ctx, a, bone);
  const p = D.J[D.PIV[bone]];
  ctx.scale(D.SC, D.SC);
  ctx.translate(-p[0], -p[1]);
}

// ---------- Head ----------
// (the kid mannequin's skull middle, in the base's own units (render/mobs/blankbase.js: HX, NECK - 31 * HS, 62.5; set
// 2.5 higher so a short neck shows under her chin), and how
// big her painted head is drawn on it: her face about 41 of her units wide, at 0.92 a touch under the skull's 42)
const HCX = 81;
// (player, 2026-12-11: "smaller head": 0.92 -> 0.84, its chin kept where it was, at 79.7)
const HCY = 61.7;
const HK = 0.84;
function head(ctx, a, mode, D, part) {
  ctx.save();
  enter(ctx, a, D, 'head');
  // (eased onto her middle as she turns to face us: the kid base's neck sits one to the side of it, so her head would
  // jump across as her drawing changes sides)
  const fk = Math.max(0, Math.min(1, a.turnF ?? 0));
  ctx.translate(HCX + (80 - HCX) * fk * fk * (3 - 2 * fk), HCY);
  // (drawn facing us, the same way round whichever way she faces)
  const hsx = a.turnSx ?? (a.flip ? -1 : 1);
  if (hsx < 0) ctx.scale(-1, 1);
  ctx.scale(HK, HK);
  const q = a.sg2 ?? {};
  q.lsx = Math.round(hsx * (1 - (a.turnF ?? 0)) * 4) / 4 || 0;
  const flash = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  if (part === 'back') drawHeadBack(ctx, a, mode, q, flash);
  else drawHeadFront(ctx, a, mode, q, flash);
  ctx.restore();
}

// Her body is drawn live, not from cached pieces, so the checks that read the piece log (tests/turns.test.js: how she
// turns, never squeezed, no jump where her drawing changes sides) would see only her head. While they listen, she logs
// a small mark on each joint, on her hem and her zip, in the frame each is really drawn in, and the top of her coat's fur
// collar for the head check's posture test (tests/human-heads.test.js). Nothing is drawn.
// [key (N/F the side), bone, joint name or a point in kid units]
const MARKS = [
  ['hand:N', 'handN', 'wrN'], ['hand:F', 'handF', 'wrF'], ['elbow:N', 'armNf', 'elN'], ['elbow:F', 'armFf', 'elF'],
  ['shoulder:N', 'armNu', 'shN'], ['shoulder:F', 'armFu', 'shF'], ['neck', 'head', 'neck'], ['hip', 'torso', 'hip'],
  ['hem:N', 'torso', [98.4, 125]], ['hem:F', 'torso', [61.6, 125]], ['zip', 'torso', [82.4, 112]],
  ['foot:N', 'footN', 'ankN'], ['foot:F', 'footF', 'ankF'],
];
function logMarks(ctx, a, D) {
  if (!PIECE_LOG.on) return;
  for (const [k, bone, j] of MARKS) {
    // (her zip where it's drawn: come round to the middle as she faces us)
    const q = !Array.isArray(j) ? null : k === 'zip' ? [W.zipX(a), j[1]] : j;
    const p = q ? [(q[0] - D.J[D.PIV[bone]][0]) * D.SC, (q[1] - D.J[D.PIV[bone]][1]) * D.SC] : D.loc(j, bone);
    // (where her head joins on, under her fur collar: eased onto her middle with her head as she faces us, head() below)
    if (k === 'neck') {
      const fk = Math.max(0, Math.min(1, a.turnF ?? 0));
      p[0] += (80 - HCX) * fk * fk * (3 - 2 * fk) * D.SC;
    }
    ctx.save();
    D.frame(ctx, a, bone);
    PIECE_LOG.list.push({ pc: { key: `sg2:mark:${k}`, box: [p[0] - 1, p[1] - 1, p[0] + 1, p[1] + 1] }, m: ctx.getTransform(), a: 0 });
    ctx.restore();
  }
  ctx.save();
  D.frame(ctx, a, 'chest');
  const c = (x, y) => [(x - D.J.ribs[0]) * D.SC, (y - D.J.ribs[1]) * D.SC];
  const top = W.collarTop();
  const pts = [...top.map(([x, y]) => c(x, y)), c(top[2][0], top[2][1] + 1.6), c(top[0][0], top[0][1] + 1.6)];
  PIECE_LOG.list.push({ pc: { key: 'sg2:collar', box: [-1, -1, 1, 1], P: { items: [{ path: { p: pts } }] } }, m: ctx.getTransform(), a: 0 });
  ctx.restore();
}
// ---------- Her pose: her shaved ice in one hand, her other hand at her side ----------
// (her arms written by their jobs, not their sides: T the hand holding her ice, always her front hand whichever way she
// faces; R her other hand)
const other = (X) => (X === 'F' ? 'N' : 'F');
const TAU = Math.PI * 2;
const mixIn = (out, k, v, w) => (out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w);
const mixArm = (out, X, vals, w) => {
  for (const [c, v] of Object.entries(vals)) mixIn(out, c + X, v, w);
};
// her ice held up out in front of her chest, ready for the next spoonful (clear of her coat's edge); her other arm
// hanging easy
const HOLD = { N: { sh: -60, el: 128, hw: -10 }, F: { sh: -66, el: 132, hw: -8 } };
const REST = { N: { sh: -8, el: 18, hw: 4 }, F: { sh: -6, el: 22, hw: 4 } };
// ---------- Her idle and her walk ----------
// (a little girl on a snow day with a treat: she stands rocking on her heels, her free hand swinging, and every so
// often acts it out: licks her ice, two long happy licks; does a happy wiggle, up on her toes; tips her head back and
// catches a falling snowflake on her tongue. She walks with a skip in it, her ice held up steady, her free arm swinging.)
const sm01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
const clamp01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v);
// (a value on a damped spring, its state kept in st[key] = [value, speed]; z under 1 swings a little past and settles)
function spr(st, key, goal, k, z, dt) {
  const s0 = (st[key] ??= [goal, 0]);
  const c = 2 * Math.sqrt(k) * z;
  const n = Math.max(1, Math.ceil(dt / (1 / 120)));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s0[1] += (k * (goal - s0[0]) - c * s0[1]) * h;
    s0[0] += s0[1] * h;
  }
  return s0[0];
}
// (a moment's weight at u seconds into it, `dur` long: eased in over `rin`, held, eased out over `rout`)
const env = (u, dur, rin = 0.4, rout = 0.45) => sm01(u / rin) * sm01((dur - u) / rout);
const addArm = (out, X, vals, w) => {
  for (const [c, v] of Object.entries(vals)) out[c + X] = (out[c + X] ?? 0) + v * w;
};
// ---------- Her walk, her own from scratch ----------
// (a little girl in big snow boots with a treat to keep safe: calm steps (the chibi pace) with her knees lifted high, each boot
// set down flat with a little stomp, a bounce up over each step and a tiny skip off the back foot, leaning on into it,
// eager; her head nodding along a beat behind; her free arm swinging wide and loose; her ice held up steady and level
// in her front hand, sloshing just a touch. Her feet are her own channels (the rig's gait steps are off, a.strideW 0),
// on her own carried phase run on by the ground she covers, so a planted boot stays put on the ground.)
// (her steps short for her little legs, her boots staying under her coat: each boot down for only 40% of the stride, so
// it covers less ground planted, and between steps a light lift off the ground, a skip-trot, both boots up a moment)
const WALK = { short: 1, duty: 0.4, knee: 0.24, rest: 0.97, hop: 0.06 };
function footOf(q, D, reach, kick, leg) {
  // [x off its rest, lift, roll in degrees (+ the heel up)] for one boot at phase q of her step
  if (q < D) {
    const s = q / D;
    const pl = s > 0.72 ? (s - 0.72) / 0.28 : 0;
    // (set down flat, the toe settling; rolling a little onto its toe to push off)
    return [reach - 2 * reach * s, 0.03 * leg * pl * pl, s < 0.14 ? -3 * (1 - s / 0.14) : 14 * pl ** 1.3];
  }
  const v = (q - D) / (1 - D);
  // (lifted, the boot dangling a touch toe down, then reaching on and set down flat)
  const lift = kick * Math.sin(Math.PI * sm01(v ** 0.9)) + 0.03 * leg * (1 - sm01(v / 0.25));
  return [-reach + 2 * reach * (0.5 - 0.5 * Math.cos(Math.PI * v)), lift, 14 * (1 - v) ** 2 + 6 * Math.sin(Math.PI * v) - 3 * v ** 3];
}
// (how much of her walk's own motion goes on as she turns: all of it seen from the side, none once she's nearly square)
const turnSettle = (a) => 1 - sm01(((a.turnF ?? 0) - 0.3) / 0.55);
// (a Hermite curve from p0 to p1 with speeds m0, m1 at its ends, at t 0..1)
const herm = (p0, p1, m0, m1, t) => {
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * m1;
};
// (her boots trade places as her drawing changes sides facing us: the near one is drawn where the far one stood, so the
// rig's springs for them trade too, mirrored, or a boot would slide across to its new place)
function tradeSprings(R) {
  if (!R) return;
  const flip = (v) => v && { x: -v.x, v: -v.v };
  [R.fxN, R.fxF] = [flip(R.fxF), flip(R.fxN)];
  [R.fyN, R.fyF] = [R.fyF, R.fyN];
  [R.toeN, R.toeF] = [R.toeF, R.toeN];
  for (const k of ['fxN', 'fxF', 'fyN', 'fyF', 'toeN', 'toeF']) if (!R[k]) delete R[k];
}
function walkOf(a, c) {
  const W0 = (a.mo.sgW ??= { p: 0 });
  const { run, H, leg, stride, k, m } = c;
  const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
  const f = clamp01(a.turnF ?? 0);
  // (facing us she takes shorter, quicker steps over the same ground, still planted)
  const amp = 1 - 0.6 * f;
  const S0 = stride * k * WALK.short * (1 + 0.45 * run);
  const S = S0 * amp;
  // (her steps carried on by the ground she really covers, in her own units (the game draws her scaled, a.gaitScale):
  // not the gait's eased speed, which lags as she stops to turn and sets off again, and a planted boot would slide)
  const odo = (m?.odo ?? 0) / (a.gaitScale ?? 1);
  const d = Math.min(S0 * 0.5, Math.abs(odo - (W0.odo ?? odo)));
  W0.odo = odo;
  // (how much she's really going somewhere: none while the game holds her on the spot to turn round, world/mobs.js)
  // (her roaming pace counted as the game counts her ground, render/monsters.js: over her size)
  const roam = Math.max(1, (m?.def?.speed ?? 24) / (m?.def?.size ?? 1) / (a.gaitScale ?? 1));
  W0.go = (W0.go ?? 1) + (Math.min(1, d / Math.max(1e-6, dt) / roam) - (W0.go ?? 1)) * Math.min(1, dt * 12);
  const go = dt > 0 ? W0.go : 1;
  // A boot on the ground stays where she set it down (never a moonwalk: the player 2026-12-12, "it did a moonwalk";
  // tests/moonwalk.test.js). Turning round mid-walk the game moves her the new way at once, while she's still drawn
  // facing the old way until the middle of her turn: so she goes along the way she's DRAWN facing (+1 forward, -1 back),
  // a planted boot moves back under her by exactly the ground she covers, and a lifted one is carried a step ahead the
  // way she's going (back in a turn's first half, short steps sideways facing us). Her steps never fade out while she
  // still travels. When the drawing changes sides, her boots trade places (each where it stood) with their steps.
  const sx = a.turnSx ?? (a.flip ? -1 : 1);
  const mx = m?.x ?? 0;
  const dxw = mx - (W0.px ?? mx);
  W0.px = mx;
  if (Math.abs(dxw) > 1e-4) W0.dir = Math.sign(dxw) * sx;
  const dir = W0.dir ?? 1;
  const PH = (W0.ph ??= { N: W0.p, F: (W0.p + 0.5) % 1 });
  const FT = (W0.ft ??= {});
  if (W0.sx !== undefined && W0.sx !== sx) {
    [PH.N, PH.F] = [PH.F, PH.N];
    const n = FT.N;
    FT.N = FT.F && { ...FT.F, x: -FT.F.x, lx: -FT.F.lx };
    FT.F = n && { ...n, x: -n.x, lx: -n.lx };
    W0.dirS = -(W0.dirS ?? 1);
    // (her body's beat shifts with them, half a stride, so her sway and arms stay in step with the boot now near)
    if (W0.ub != null) W0.ub = (W0.ub + 0.5) % 1;
    tradeSprings(a.mo.rig);
  }
  W0.sx = sx;
  // (eased, so a boot already in the air turns back over a few frames, never in one)
  W0.dirS = Math.max(-1, Math.min(1, (W0.dirS ?? 1) + (dir - (W0.dirS ?? 1)) * Math.min(1, dt * 14)));
  const dirS = W0.dirS;
  const D = WALK.duty - 0.05 * run;
  // (square to us she pivots on her boots: a planted one waits, a lifted one finishes its step and sets down, so both are
  // down as her drawing changes sides; then she steps on out of it)
  const piv = sm01((f - 0.75) / 0.2);
  const du = d / S;
  // (a lifted boot always finishes its step and comes down, even held on the spot; a planted one waits for ground)
  const air = Math.max(du * (1 + piv), dt * 1.6);
  PH.N = (PH.N + (PH.N < D ? du * (1 - piv) : air)) % 1;
  PH.F = (PH.F + (PH.F < D ? du * (1 - piv) : air)) % 1;
  // (her body's beat: two bounces a stride, eased back into step with her near boot after an early step, never jolted)
  const near = ((((PH.N - (W0.ub ?? PH.N) + 0.25) % 1) + 1) % 1) - 0.25;
  // (at her usual walking beat even while her steps quicken facing us: a quicker bounce would shake her whole body)
  const dub = du * amp;
  W0.ub = (((W0.ub ?? PH.N) + dub + Math.max(-dub * 0.5, Math.min(dub * 0.5, near))) % 1 + 1) % 1;
  const p = W0.ub;
  W0.p = PH.N;
  a.sgWalkP = p;
  // (what her own steps are doing, for the walk checks (tests/walk-pace.test.js): her strides a second on her own stride)
  if (a.gait) a.gait = { ...a.gait, cadence: a.gait.v / S, stride: S };
  const reach = (S * D) / 2;
  // (how far a planted boot may be left before it must step: from her full side-on step, not her short ones facing us,
  // or it would be dragged in as she comes round)
  const far = (reach / amp) * 1.6;
  const kick = leg * (WALK.knee + 0.06 * run);
  const out = { wa: -100 };
  // (her body's own rise and fall: lowest as each boot takes her weight, her knees giving, highest in the little lift
  // between steps; never higher than a planted boot lets her, so she's never off the ground standing on it)
  // (half of it while she pivots square to us, both boots down)
  let lift = (WALK.rest - 1) * leg + WALK.hop * leg * (1 - 0.5 * piv) * (0.5 - 0.5 * Math.cos(4 * Math.PI * (p - D / 2)));
  const still = (a.walkW ?? 0) < 0.02;
  for (const X of ['N', 'F']) {
    const s0 = (FT[X] ??= { x: footOf(PH[X], D, reach, kick, leg)[0], lx: 0, down: PH[X] < D });
    // (a planted boot left too far behind, as one set down facing us when she turns back side on, steps now)
    if (!still && PH[X] < D && s0.x * dirS < -reach * 1.15) PH[X] = D;
    const q = PH[X];
    const [dx, ly, roll] = footOf(q, D, reach, kick, leg);
    if (still) Object.assign(s0, { x: dx, lx: dx, down: q < D });
    else if (q < D) {
      s0.down = true;
      s0.x = Math.max(-far, Math.min(far, s0.x - d * dir));
    } else {
      if (s0.down) Object.assign(s0, { down: false, lx: s0.x });
      const v = (q - D) / (1 - D);
      // (a step ahead the way she's going; held on the spot, back down at its own place)
      const tan = dirS * go * ((-2 * reach * (1 - D)) / D);
      s0.x = herm(s0.lx, dirS * reach * go, tan, tan, v);
    }
    out[`fx${X}`] = s0.x;
    out[`fy${X}`] = ly;
    // (rolling onto her toe and dangling it are side-on things: gone facing us and walking back)
    out[`toe${X}`] = roll * (1 - f) * Math.max(0, dirS);
    // (her hips as high as each planted boot lets them, her knees soft: never off the ground, never a leg snapped straight)
    if (q < D) lift = Math.min(lift, Math.sqrt(Math.max(0, (0.985 * leg) ** 2 - s0.x ** 2)) - leg + ly);
  }
  // (after an early step, her boots ease back to half a stride apart: only the one in the air hurries or waits)
  const gap = ((((PH.F - PH.N) % 1) + 1) % 1) - 0.5;
  if (Math.abs(gap) > 1e-4 && du > 0) {
    const fix = Math.max(-du * 0.6, Math.min(du * 0.6, gap));
    if (PH.F >= D) PH.F = (((PH.F - fix) % 1) + 1) % 1;
    else if (PH.N >= D) PH.N = (((PH.N + fix) % 1) + 1) % 1;
  }
  // (her lifted knee pushing her coat's hem: how high it's up, and how far forward, for outfit.js's skirt cloth)
  let up = 0;
  let fwd = 0;
  for (const X of ['N', 'F']) {
    const u = (out[`fy${X}`] ?? 0) / kick;
    if (u > up) (up = u), (fwd = (out[`fx${X}`] ?? 0) / Math.max(1e-3, reach));
  }
  a.sgKnee = { up: clamp01(up), fwd };
  const s2 = Math.sin(p * 2 * TAU);
  const sw = Math.cos(p * TAU);
  Object.assign(out, {
    x: H * (0.004 + 0.012 * run),
    lift,
    // (upright, never hunched (the player, 2026-12-11: "i dont like that he hunches forwards"), rocking a touch with
    // each step; leaning in only running)
    tilt: 5 * run + 0.5 * Math.sin(p * 2 * TAU - 0.9),
    // (her hips turning with the leg that's forward, her middle against them, her chest a beat behind)
    pelvis: 3.2 * Math.sin(p * TAU - 0.2),
    waist: -2 * Math.sin(p * TAU - 0.5),
    chest: -1 * Math.sin(p * TAU - 0.9),
    turnC: -0.16 * sw,
    turnP: 0.12 * sw,
    // (her head held up, nodding a little along with each step, a beat behind it)
    head: -1.5 + 1.2 * Math.sin(p * 2 * TAU - 1.3),
    neckR: 1.2 * Math.sin(p * 2 * TAU - 1.6),
    shrugN: 1,
    shrugF: 1.5 + 1.6 * sw,
    reachF: H * 0.012 * sw,
  });
  void s2;
  return out;
}
// Her moments, one after another on their own carried clock (it runs only while she stands at ease): [what, seconds].
// (quiet between them: only one moment at a time)
const MOMENTS = [
  ['rest', 2], ['look', 3], ['rest', 1.4], ['lick', 3.4], ['proud', 1.8], ['rest', 1.6], ['hum', 3.2], ['rest', 1.4],
  ['wiggle', 2.6], ['rest', 1.8], ['admire', 2.8], ['rest', 1.4], ['catch', 3.2], ['giggle', 2], ['rest', 1.6],
];
// Her moods walking, on their own carried clock (it runs only while she walks): [face, seconds]
const WALK_MOODS = [['cheery', 2.2], ['peek', 2.2], ['cheery', 1.4], ['hum', 2.8], ['cheery', 1.2], ['curious', 2.2], ['giggle', 1.6], ['cheery', 1.6], ['glance', 1.6]];
const WALK_CYCLE = WALK_MOODS.reduce((t, [, d]) => t + d, 0);
const CYCLE = MOMENTS.reduce((t, [, d]) => t + d, 0);
function momentAt(c) {
  let u = ((c % CYCLE) + CYCLE) % CYCLE;
  for (const [what, dur] of MOMENTS) {
    if (u < dur) return { what, u, dur };
    u -= dur;
  }
  return { what: 'rest', u: 0, dur: 1 };
}
// (her ice arm by its job: `EAT` from moves.js is written T/R; here the T arm's three channels)
const EAT_T = { sh: EAT.sT, el: EAT.eT, hw: EAT.wT };
function ownAct(m, a, out, q, hands) {
  const S = (a.mo.sgA ??= {});
  const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
  const T = a.sgHold ?? 'N';
  const Rs = other(T);
  const walkW = a.walkW ?? 0;
  const still = 1 - walkW;
  // (hurt a moment ago, she forgets her fun for a bit)
  const ease = sm01(((a.hurtAgo ?? 9) - 0.3) / 0.6);
  // standing: rocking gently heel to toe, her free hand swinging a little with it (a carried clock, never jumping)
  S.rock = ((S.rock ?? 0) + dt * 0.55) % 1;
  const rk = Math.sin(S.rock * TAU);
  out.tilt = (out.tilt ?? 0) + 1.4 * rk * still * ease;
  out.toeN = (out.toeN ?? 0) + Math.max(0, -rk) * 6 * still * ease;
  out.toeF = (out.toeF ?? 0) + Math.max(0, -rk) * 6 * still * ease;
  addArm(out, Rs, { sh: -5 * rk, el: 4 * rk }, still * ease);
  // walking (her own walk, walkOf above): her free arm swinging wide and loose against her steps, forward as her front
  // boot lands, its hand trailing a beat behind; her ice arm holding the cup up steady, giving a little with each
  // step, the ice sloshing a touch
  if (walkW > 0) {
    const p = a.sgWalkP ?? 0;
    const sw0 = walkW * turnSettle(a);
    const sw = Math.cos(p * TAU);
    const lag = Math.sin(p * 2 * TAU - 1.2);
    // (all of it stilled as she turns to face us, so her arms and cup are square when her drawing changes sides)
    // (her free arm swings mostly behind her, so it's seen: out back as her front boot lands, its elbow bending a beat
    // later and its hand flopping after that; forward, it tucks in at her side)
    const back = Math.cos(p * TAU - 0.35);
    const elLag = Math.cos(p * TAU - 1.1);
    // (small and smooth: the player, 2026-12-11, "his hands moves so clunky it shouldnt move a lot")
    addArm(out, Rs, { sh: 4 - 8 * back, el: 24 + 5 * elLag, hw: 8 + 4 * Math.sin(p * TAU - 1.8) }, sw0);
    addArm(out, T, { sh: 0.5 * lag, el: -1 * lag, hw: 0.8 * lag }, sw0);
    a.sg.iceTilt += 0.06 * Math.sin(p * 2 * TAU - 1.9) * sw0;
    // (her swinging hand soft and loosely curled, never a flat palm)
    hands[Rs] = blendShape(hands[Rs], blendShape('relaxed', 'limp', 0.6), walkW);
    // her moods as she goes, each with its own little act: gazing down at her ice, her head dipping to it; humming,
    // her head swaying to her tune; looking up at the snow, chin up; giggling, her shoulders shaking a little; a glance
    // back over her shoulder (all small)
    const busy = 1 - (a.sgBusy ?? 0);
    S.wclock = (S.wclock ?? 0) + dt * walkW * busy * ease;
    let u = ((S.wclock % WALK_CYCLE) + WALK_CYCLE) % WALK_CYCLE;
    let mood = WALK_MOODS[0];
    for (const md of WALK_MOODS) {
      if (u < md[1]) {
        mood = md;
        break;
      }
      u -= md[1];
    }
    const [face, dur] = mood;
    const mw = env(u, dur, 0.35, 0.35) * walkW * busy * ease * turnSettle(a);
    if (walkW > 0.5 && busy > 0.5) q.face = face;
    if (face === 'peek') {
      out.head += 4 * mw;
      a.sg.iceTilt -= 0.08 * mw;
    } else if (face === 'hum') {
      out.neckR += 2.5 * Math.sin(u * 3.6) * mw;
      out.head += 1.2 * Math.sin(u * 3.6 + 1) * mw;
    } else if (face === 'curious') out.head -= 5 * mw;
    else if (face === 'giggle') {
      const sh = Math.abs(Math.sin(u * 13)) * sm01((1.3 - u) / 0.4);
      out.shrugN += 1.6 * sh * mw;
      out.shrugF += 1.6 * sh * mw;
      out.head += 1.5 * sh * mw;
    } else if (face === 'glance') out.neckR -= 3 * mw;
  }
  // her moments, standing at ease only (the clock is carried, so it never jumps as she stops and starts)
  const calm = still * ease * (a.calm ?? 1) * (1 - (a.sgBusy ?? 0));
  S.clock = (S.clock ?? 0) + dt * calm;
  const mo = momentAt(S.clock);
  const w = env(mo.u, mo.dur) * calm;
  if (w > 0.001) {
    const u = mo.u;
    if (mo.what === 'lick') {
      // the cup brought up to her mouth, two long licks up its side, her head riding up each one, then a happy sigh
      // (the cup brought right up to her face, her head kept up: she sits up straight for her treat)
      mixArm(out, T, EAT_T, w);
      out.head += 1.5 * w;
      const lk = [0.7, 1.7].reduce((v, t0) => v + Math.sin(Math.PI * sm01((u - t0) / 0.8)) * (u > t0 && u < t0 + 0.8 ? 1 : 0), 0);
      out.head -= 6 * lk * w;
      out.lift += 0.004 * lk * w;
      a.sg.iceTilt -= 0.2 * lk * w;
      hands[Rs] = blendShape(hands[Rs], 'cup', w * 0.5);
      if (w > 0.5) q.face = u < 0.55 ? 'grin' : u < 2.6 ? 'lick' : 'content';
    } else if (mo.what === 'wiggle') {
      // a happy wiggle: up on her toes, her shoulders and hips swinging side to side, her free hand flapping
      const wg = Math.sin(u * 9) * sm01((u - 0.2) / 0.3) * sm01((2.2 - u) / 0.3);
      out.waist += 4 * wg * w;
      out.chest -= 3 * wg * w;
      out.head += 3 * wg * w;
      out.neckR += 4 * wg * w;
      out.pelvis = (out.pelvis ?? 0) + 3 * wg * w;
      out.toeN += 12 * w;
      out.toeF += 12 * w;
      out.lift += 0.008 * w;
      addArm(out, Rs, { sh: -24 + 10 * wg, el: 40, hw: 12 * wg }, w);
      hands[Rs] = blendShape(hands[Rs], 'wave', w);
      if (w > 0.5) q.face = 'content';
    } else if (mo.what === 'look') {
      // looking about: a glance back over her shoulder, then up at the falling snow, curious
      const back = sm01((u - 0.2) / 0.3) * sm01((1.4 - u) / 0.3);
      const up = sm01((u - 1.5) / 0.35) * sm01((2.7 - u) / 0.3);
      out.neckR -= 4 * back * w;
      out.head -= 6 * up * w;
      if (w > 0.5) q.face = u < 1.45 ? 'glance' : 'curious';
    } else if (mo.what === 'proud') {
      // pleased with herself after her lick, chin up a touch
      out.head -= 2 * w;
      out.lift += 0.003 * w;
      if (w > 0.5) q.face = 'proud';
    } else if (mo.what === 'hum') {
      // humming a little tune, eyes shut, swaying gently side to side
      const sw2 = Math.sin(u * 3.4);
      out.neckR += 3 * sw2 * w;
      out.tilt += 0.8 * sw2 * w;
      addArm(out, Rs, { sh: -3 * sw2, hw: 6 * sw2 }, w);
      if (w > 0.5) q.face = 'hum';
    } else if (mo.what === 'admire') {
      // holding her ice up a little and gazing at it, adoring
      mixArm(out, T, EAT_T, 0.35 * w);
      out.head += 4 * w;
      a.sg.iceTilt -= 0.12 * w;
      if (w > 0.5) q.face = 'peek';
    } else if (mo.what === 'giggle') {
      // giggling to herself, her shoulders shaking a little
      const sh = Math.abs(Math.sin(u * 13)) * sm01((1.5 - u) / 0.4);
      out.shrugN += 2 * sh * w;
      out.shrugF += 2 * sh * w;
      out.head += 2 * sh * w;
      if (w > 0.5) q.face = 'giggle';
    } else if (mo.what === 'catch') {
      // her head tipped right back, mouth open, tongue out, waiting; a flake lands on it; then a pleased gulp
      const up = sm01((u - 0.2) / 0.6) * sm01((2.7 - u) / 0.4);
      out.head -= 16 * up * w;
      out.chest -= 3 * up * w;
      out.tilt -= 1.5 * up * w;
      out.toeN += 8 * up * w;
      out.toeF += 8 * up * w;
      addArm(out, Rs, { sh: -18 * up, el: 30 * up }, w);
      hands[Rs] = blendShape(hands[Rs], 'open', up * w * 0.6);
      a.sg.catch = { u, w: w * up };
      if (w > 0.5) q.face = u < 0.4 ? 'cheery' : u < 2.1 ? 'lick' : u < 2.6 ? 'surprised' : 'content';
    }
  }
}

// ---------- Her turn round ----------
// (through a front view, never a flip or a squeeze: she turns square to us with both hands round her ice in front of
// her, so it stays in the same hand and nothing jumps as her drawing changes sides (tests/turns.test.js); on this rig
// the far forearm bends the other way to mirror the near one)
const TURN = 0.34;
const FRONT = { x: 0, tilt: 0, pelvis: 0, waist: 0, chest: 0, neckR: 0, head: 0, shN: 10, elN: 40, hwN: 0, shF: -2, elF: -60, hwF: 0, shrugN: -3, shrugF: -3, reachN: 0, reachF: 0, drop: 0, turnC: 0, turnP: 0 };
function turnAct(a, out) {
  const S = (a.mo.sgT ??= {});
  const f = frontPose(out, a, FRONT);
  if (f > 0) {
    const mid = midSwing(f);
    // (a little hop of a turn, chin up; bounce kept small)
    out.lift += 0.012 * mid;
    out.head -= 3 * mid;
  }
  S.hold = turnHold(S, a, 0.3);
  // (her body's springs quick while she turns, so she's truly square to us, mirrored, when her drawing changes sides)
  if (a.mo.rig) a.mo.rig.fbSnap = f > 0;
  return f;
}
// ---------- Her follow-through ----------
// (what makes a walk alive, the bosses' way: every loose thing on her answers her steps a beat late on its own soft
// spring. Each footfall gives a little jolt that rings out (her hair, her kasa, her coat's hem and her ice all bounce
// with it); her hair streams back a touch as she goes and lags behind every nod of her head; her kasa rocks on its
// cord. All of it small (bounce a bit, not much), and all of it settled to nothing as she turns to face us.)
function follow(m, a, out, q, dt, front) {
  const S = (a.mo.sgF ??= {});
  const walkW = a.walkW ?? 0;
  // (her drawing changes sides mid-turn: every swing is turned over with it, so it swings straight on)
  const sx = a.turnSx ?? (a.flip ? -1 : 1);
  if (S.sx !== undefined && S.sx !== sx) for (const k of ['b0', 'b1', 'b2', 'f1', 'f2', 'k']) if (S[k]) (S[k][0] = -S[k][0]), (S[k][1] = -S[k][1]);
  S.sx = sx;
  if (!(dt > 0)) return void (q.hair = S.last ?? null);
  // a footfall: as either boot comes down (her walk's phase passing 0 or a half)
  const p = a.sgWalkP ?? 0;
  const prev = S.p ?? p;
  S.p = p;
  if (walkW > 0.3 && Math.floor(p * 2) !== Math.floor(prev * 2)) {
    const J = (S.jolt ??= [0, 0]);
    J[1] += 9 * walkW;
  }
  const j = spr(S, 'jolt', 0, 260, 0.32, dt);
  // her head's turn this frame (its nods, her body's rock): the hair lags behind it
  const hd = (out.head ?? 0) + (out.tilt ?? 0) + (out.neckR ?? 0) * 0.5;
  const dh = S.hd == null ? 0 : (hd - S.hd) / dt;
  S.hd = hd;
  const go = Math.min(1, walkW) * (1 - front);
  const lagK = -0.0016;
  const back0 = spr(S, 'b0', 0.025 * go + 0.03 * j + lagK * dh, 120, 0.55, dt);
  const back1 = spr(S, 'b1', 0.05 * go + 0.06 * j + lagK * 1.6 * dh, 90, 0.5, dt);
  const back2 = spr(S, 'b2', 0.07 * go + 0.08 * j + lagK * 2 * dh, 70, 0.45, dt);
  const fr1 = spr(S, 'f1', 0.02 * go + 0.035 * j + lagK * dh, 150, 0.5, dt);
  const fr2 = spr(S, 'f2', 0.03 * go + 0.05 * j + lagK * 1.4 * dh, 110, 0.45, dt);
  const kasa = spr(S, 'k', 0.05 * go + 0.08 * j + lagK * 2.4 * dh, 55, 0.4, dt);
  const kasaY = spr(S, 'ky', 1.6 * j, 140, 0.45, dt);
  const keep = 1 - front;
  q.hair = S.last = { back: [back0 * keep, back1 * keep, back2 * keep], front: [0, fr1 * keep, fr2 * keep], kasa: kasa * keep, kasaY: kasaY * keep };
  // her coat's hem and her ice bounce with each footfall too
  a.sg.jolt = j * keep;
  a.sg.iceTilt += 0.05 * j * keep;
}
function pose(m, a, out) {
  // (her ice always in her front hand, whichever way she faces, like the hero's things (the player, 2026-12-11:
  // "Always front hand"): turning, both her hands come round it at her middle, where it's the same from either side)
  a.sgHold = 'N';
  // (her face: cheery at rest; the studio's faces sheet shows any of them on `faceTest`)
  const q = (a.sg2 ??= {});
  q.face = typeof m.faceTest === 'string' ? m.faceTest : 'cheery';
  q.mouth = m.sayMouth ?? null;
  a.sg ??= {};
  if (!out || !a.mo) return;
  const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
  const T = a.sgHold ?? 'N';
  const Rs = other(T);
  // (she never lets go of her ice, beaten or not)
  const hands = { [T]: 'grip', [Rs]: m.hp > 0 ? 'relaxed' : 'limp' };
  mixArm(out, T, HOLD[T], 1);
  mixArm(out, Rs, REST[Rs], 1);
  a.sg.iceTilt = 0;
  a.sg.catch = null;
  if (m.hp > 0) ownAct(m, a, out, q, hands);
  // her attacks, flinches and fall over her idle (moves.js), its gear onto her ice
  const mv = snowMoves(m, a, out, T);
  a.sgBusy = mv?.w ?? 0;
  if (mv) {
    if (mv.face && mv.w > 0.5) q.face = mv.face;
    const H = (a.mo.sgHB ??= {});
    // (a move's hand shapes cross-faded over a fifth of a second as its beats change them, never switched in a frame)
    const fade = (job, want) => {
      const e = (H[job] ??= { to: want, from: want, u: 1, last: want });
      if (e.to !== want) Object.assign(e, { from: e.last, to: want, u: 0 });
      e.u = Math.min(1, e.u + dt / 0.2);
      e.last = e.u >= 1 ? want : blendShape(e.from, want, sm01(e.u));
      return e.last;
    };
    if (mv.hands?.T) hands[T] = blendShape(hands[T], fade('T', mv.hands.T), mv.w);
    if (mv.hands?.R) hands[Rs] = blendShape(hands[Rs], fade('R', mv.hands.R), mv.w);
    a.sg.iceTilt += (mv.gear?._tip ?? 0) * mv.w;
    a.sgFx = mv.fx;
  } else a.sgFx = null;
  if (typeof m.faceTest === 'string') q.face = m.faceTest;
  const front = turnAct(a, out);
  // (turning, her free hand comes round her ice too, and the cup comes to her middle between her hands)
  if (front > 0) hands[Rs] = blendShape(hands[Rs], 'cup', midSwing(front) * 0.6);
  a.sg.iceMid = front;
  // (her own walk steps her feet: the gait's steps stay off)
  a.strideW = 0;
  follow(m, a, out, q, dt, front);
  HANDS.handRig(m, a, dt, hands);
}

const DRESS = {
  id: 'snowgirl',
  skin: { lt: L.skin[0], base: L.skin[1], sh: L.skin[2], deep: L.skin[3], ink: INK, guides: false, out: LW },
  liveHead: true,
  noMoves: true,
  // (her moves' little effects: the brain freeze's burst, the flung ice, the stomp's snow; the snowflake she catches)
  fx: (ctx, m, a, S, matOf, D) => shown('fx') && W.fx(ctx, a, D),
  under: {
    // (behind her whole body: the hair behind her head)
    armF: (ctx, a, mode, S, D) => shown('hairBack') && head(ctx, a, mode, D, 'back'),
  },
  // (each piece named for the part check, tools/partcheck.html: her sleeve is part of its arm, her coat's top and
  // skirt one garment 'coat', her far hand drawn in front of her while it holds her ice)
  over: {
    // (her tights over her legs, her boots over her feet)
    legF: (ctx, a, mode) => shown('legF') && W.tights(ctx, a, mode, 'F'),
    legN: (ctx, a, mode) => shown('legN') && W.tights(ctx, a, mode, 'N'),
    footFskin: (ctx, a, mode, S, D) => shown('boots') && W.boot(ctx, a, mode, D, 'F'),
    footNskin: (ctx, a, mode, S, D) => shown('boots') && W.boot(ctx, a, mode, D, 'N'),
    // (each sleeve over its arm)
    armF: (ctx, a, mode, S, D) => shown('armF') && W.sleeve(ctx, a, mode, D, 'F'),
    armN: (ctx, a, mode, S, D) => shown('armN') && W.sleeve(ctx, a, mode, D, 'N'),
    // (her coat's skirt over her hips and thighs, then its top inside her outline, the drawstring over the seam)
    torsoSkin: (ctx, a, mode, S, D) => {
      if (shown('coat')) {
        W.skirt(ctx, a, mode, D);
        W.top(ctx, a, mode, D);
      }
      if (mode === 'fill') logMarks(ctx, a, D);
      // (her far hand holding her ice across her front)
      if ((a.sgHold ?? 'N') === 'F') {
        if (PARTVIEW.front) PARTVIEW.front.handF = 1;
        if (shown('ice')) W.ice(ctx, a, mode, D, 'F');
        if (shown('handF')) HANDS.hand(ctx, a, mode, 'F');
      }
    },
    // (her fur collar round her neck, under her chin)
    neckSkin: (ctx, a, mode, S, D) => shown('coat') && W.collar(ctx, a, mode, D),
    head: (ctx, a, mode, S, D) => shown('head') && head(ctx, a, mode, D, 'front'),
    // (her far hand behind her, unless it holds her ice across her front: then over her body, above)
    handFskin: (ctx, a, mode) => {
      if ((a.sgHold ?? 'N') !== 'F' && shown('handF')) HANDS.hand(ctx, a, mode, 'F');
    },
    handNskin: (ctx, a, mode, S, D) => {
      if ((a.sgHold ?? 'N') === 'N' && shown('ice')) W.ice(ctx, a, mode, D, 'N');
      if (shown('handN')) HANDS.hand(ctx, a, mode, 'N');
    },
  },
  // (the part check's join points: where each sleeve meets her body at the shoulder, top and underarm; her coat's
  // waist either side, where its top meets its skirt under the drawstring)
  points: (a, D) => {
    const P = {};
    for (const k of ['N', 'F']) {
      const q = W.sleeveEnds(a, k);
      if (q) Object.assign(P, { [`top${k}`]: q.top, [`pit${k}`]: q.pit, [`cuff${k}`]: q.cuff });
    }
    const T = (x, y) => D.at(a, 'torso', [(x - D.J.hip[0]) * D.SC, (y - D.J.hip[1]) * D.SC]);
    P.waistF = T(D.J.navel[0] - 14.4, 101.4);
    P.waistN = T(D.J.navel[0] + 14.4, 101.4);
    return P;
  },
  pose,
  walk: walkOf,
  turn: TURN,
};
const R = dressRig('kid', DRESS);
// Her part checks (tools/partcheck.html): her far arm and back hair under her body and coat; each arm one shape with
// its sleeve, her coat one shape; her face and her ice always seen; each sleeve one cloth with her coat at the
// shoulder, no line along the seam; her coat's top and skirt one garment at the waist; all of it one cloth in one light.
const CHECKS = {
  lines: 'outer',
  under: [['armF', ['body', 'coat']], ['hairBack', ['head', 'body', 'coat']]],
  oneOf: [['armN'], ['armF'], ['coat']],
  visible: [['head', 0.8, 'calm'], ['ice', 0.6, 'calm']],
  joins: [
    ['shoulder N', ['armN', 'body', 'coat'], [['topN', 'shN', 'pitN']], 3, { seamless: true }],
    ['shoulder F', ['armF', 'body', 'coat'], [['topF', 'shF', 'pitF']], 3, { seamless: true }],
    ['elbow N', ['armN'], [['shN', 'elN', 'wrN']], 3],
    ['elbow F', ['armF'], [['shF', 'elF', 'wrF']], 3],
  ],
  garments: [
    ['coat', [['waistF', 'waistN']]],
    [['armN', 'coat'], [['topN', 'pitN']], { notch: false }],
    [['armF', 'coat'], [['topF', 'pitF']], { notch: false }],
  ],
  cloth: [[['armN', 'armF', 'coat']]],
};
const rig = R.rig;
void PARTVIEW;
export const SNOWGIRL_ART = { pad: 16, walk: 8, idle: 8, attack: 5, stride: R.stride, atkMs: [120, 420, 220, 260], draw: R.still, rig, noHop: true, checks: CHECKS };
export const SNOWGIRL_SIZE = { w: Math.round(R.w), h: Math.round(R.h), speed: Math.round(R.speed) };
