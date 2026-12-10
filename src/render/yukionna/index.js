// The new Yuki-onna (2026-12-10, the full remake; the player: "scrap both ... and remake them from scratch", "Same
// characters, new build"): Frozen Peak's snow woman, secretly on holiday. Built the way Lady Chanterelle and Lady Fubuki
// were: her own dressed copy of the blank bases' rig (rig.js) on the spirit build (body.js: she floats, no feet), her
// head painted in head.js; approved by the player and swapped into the game in place of the old one ("Yes, swap her
// in"; the old build kept in tv-archive/yukionna-holiday-mode-2026-12-10).
// Picked by the player: eye A, hair B (a hime cut), white hair and white eyes, the long fringe parted over her eyes
// (head.js). Her clothes and snow fumes: outfit.js; her hands: hands.js; her moves: moves.js.
import { dressRig } from './rig.js';
import { drawHeadBack, drawHeadFront, G as HG, FACES } from './head.js';
import { makeOutfit } from './outfit.js';
import { makeHands, blendShape } from './hands.js';
import { frontPose, midSwing, turnHold } from '../mobs/turnkit.js';
import { yukiMoves } from './moves.js';
import { PIECE_LOG } from '../bossart/kit.js';
import { PARTVIEW, shown } from '../partview.js';

const L = {
  ink: '#9a86b4',
  skin: ['#ffffff', '#fbf9ff', '#ebe6f8', '#cdc4e8'],
};
const INK = L.ink;
const BIGK = 1;
const LW = 2 / BIGK;
const W = makeOutfit({ ink: INK, lw: LW });
// (her hands are drawn in the rig's own space, smaller than the kid units the clothes use: a fine line)
const HANDS = makeHands({ ink: INK, lw: LW * 0.4, skin: { lt: L.skin[0], base: L.skin[1], sh: L.skin[2], deep: L.skin[3] } });

function enter(ctx, a, D, bone) {
  D.frame(ctx, a, bone);
  const p = D.J[D.PIV[bone]];
  ctx.scale(D.SC, D.SC);
  ctx.translate(-p[0], -p[1]);
}

// ---------- Head ----------
// (the spirit mannequin's head middle, in the base's own units, and how big her painted head is drawn on it; 79.2, a
// touch back from 80, so at rest it sits over her, not poking forward: the head check's posture test, 2026-12-11)
const HCX = 79.2;
const HCY = 53.4;
const HS = 1.18;
// (and how far it sits down onto her neck: the player, 2026-12-10, "neck feels too long and head looks a bit big"; 1.9
// then, raised to 1.45 on 2026-12-11 so her chin clears her collar (the head check's posture test; the player: "Fix
// Yuki's four first"))
const HDROP = 1.45;
function head(ctx, a, mode, D, part) {
  ctx.save();
  enter(ctx, a, D, 'head');
  const n = D.J.neck;
  ctx.translate(n[0], n[1] + HDROP);
  ctx.scale(HS, HS);
  ctx.translate(-n[0], -n[1]);
  ctx.translate(HCX, HCY);
  // (drawn facing us, the same way round whichever way she faces)
  const hsx = a.turnSx ?? (a.flip ? -1 : 1);
  if (hsx < 0) ctx.scale(-1, 1);
  ctx.scale(HG, HG);
  const q = a.yk2 ?? {};
  q.lsx = Math.round(hsx * (1 - (a.turnF ?? 0)) * 4) / 4 || 0;
  const flash = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  if (part === 'back') drawHeadBack(ctx, a, mode, q, flash);
  else drawHeadFront(ctx, a, mode, q, flash);
  ctx.restore();
}

// ---------- Her turn round ----------
// (through a front view, never a flip or a squeeze: she floats round square to us, her sleeves swinging out, her fan
// hand and her free hand each kept by her (the fan never changes hands), then faces the new way)
const TURN = 0.34;
// (facing us: upright and square, her elbows at her sides and her hands meeting in front of her obi, truly mirrored,
// so nothing jumps as her drawing changes sides (tests/turns.test.js); on this rig the far forearm bends the other
// way to mirror the near one)
const FRONT = { x: 0, tilt: 0, pelvis: 0, waist: 0, chest: 0, neckR: 0, head: 0, shN: 10, elN: 40, hwN: 0, shF: 0, elF: -60, hwF: 0, shrugN: -3, shrugF: -3, reachN: 0, reachF: 0, drop: 0, turnC: 0, turnP: 0 };
function turnAct(a, out) {
  const S = (a.mo.ykT ??= {});
  const f = frontPose(out, a, FRONT);
  if (f > 0) {
    const mid = midSwing(f);
    // (her arms a little out from her sides on the way, so neither crosses her body as her drawing changes sides; a
    // small lift, chin up; bounce kept small)
    out.shF += 10 * mid;
    out.shN -= 10 * mid;
    out.lift += 0.012 * mid;
    out.head -= 3 * mid;
  }
  S.hold = turnHold(S, a, 0.3);
  // (her body's springs quick while she turns, so she's truly square to us, mirrored, when her drawing changes sides)
  if (a.mo.rig) a.mo.rig.fbSnap = f > 0;
  return f;
}

// ---------- Her idle and glide ----------
// (the player's picks, 2026-12-10: she floats, a young woman, a sleepy holiday mood. She hangs in the air half
// asleep, fanning herself slowly; every so often she acts it out: yawns behind her hand, nods off and jolts awake,
// tips her face up to bask with her fan held up as a sunshade. She glides the same way: unhurried, fanning on.)
const sm01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
// (a moment's weight at u seconds into it, `dur` long: eased in over `rin`, held, eased out over `rout`)
const env = (u, dur, rin = 0.45, rout = 0.5) => sm01(u / rin) * sm01((dur - u) / rout);
const mixIn = (out, k, v, w) => (out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w);
// Her arms are written by their jobs, not their sides: T her fan hand, R her other hand (both arms take the same
// signs on this rig). Which side each is on changes with every turn; they stay the same hands of hers.
const other = (X) => (X === 'F' ? 'N' : 'F');
const mixArm = (out, X, vals, w) => {
  for (const [c, v] of Object.entries(vals)) mixIn(out, c + X, v, w);
};
const addArm = (out, X, vals, w) => {
  for (const [c, v] of Object.entries(vals)) out[c + X] = (out[c + X] ?? 0) + v * w;
};
// her fan held up at her chest: in her near hand, or in her far hand reaching across her front, that hand and the fan
// then drawn over her body (anywhere else it hid behind her body, her hair or her near sleeve; the player,
// 2026-12-10: "the fan gets hidden when she looks back")
const FAN = { N: { sh: -40, el: 120, hw: -6, shrug: 1 }, F: { sh: -52, el: 124, hw: -8, shrug: 2 } };
// her other hand: hanging soft at her side, a little forward (near: never across her, where its sleeve would cover
// the fan in her far hand), or hanging soft at her far side
const REST = { N: { sh: -14, el: 36, hw: 4 }, F: { sh: -12, el: 64, hw: 6 } };
// her body at rest: leaning back a little in the air, her head drooping sleepily to one side
const STANCE = { chest: -1.5, waist: 1, head: 4, neckR: 2 };
// Her moments, one after another on their own carried clock (it runs only while she floats at ease): [what, seconds].
const MOMENTS = [['rest', 3.6], ['yawn', 2.8], ['rest', 3.4], ['doze', 4], ['rest', 3], ['bask', 3.4]];
const CYCLE = MOMENTS.reduce((t, [, d]) => t + d, 0);
function momentAt(c) {
  let u = ((c % CYCLE) + CYCLE) % CYCLE;
  for (const [what, dur] of MOMENTS) {
    if (u < dur) return { what, u, dur };
    u -= dur;
  }
  return { what: 'rest', u: 0, dur: 1 };
}
// (a hand shape with each finger's curl moved by d(i), i 0 index to 3 little finger)
function fingerWave(base, d) {
  const sh = blendShape(base, base, 0);
  for (let i = 0; i < 4; i++) sh.c[i + 1] = sh.c[i + 1].map((x) => Math.max(-0.02, Math.min(1.02, x + d(i))));
  return sh;
}
function ownAct(m, a, out, q) {
  const S = (a.mo.ykA ??= {});
  const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
  const yk = a.yk;
  const T = a.ykHold ?? 'N';
  const R = other(T);
  const hands = { [T]: 'grip', [R]: T === 'N' ? 'relaxed' : 'flat' };
  if (m.hp <= 0) return { F: 'limp', N: 'limp' };
  const walkW = a.walkW ?? 0;
  const still = 1 - walkW;
  // (hurt a moment ago, she lets go of her ease)
  const ease = sm01(((a.hurtAgo ?? 9) - 0.3) / 0.6);
  // her arms by their jobs, over the base's (gliding too: the base's ghost reach is hers no longer)
  mixArm(out, T, FAN[T], ease);
  mixArm(out, R, REST[R], ease);
  for (const [k, v] of Object.entries(STANCE)) out[k] = (out[k] ?? 0) + v * still * ease;
  // her fanning: slow lazy strokes from the wrist and a little from the elbow, on its own carried clock, slower as she
  // dozes, a little quicker gliding
  S.fanPh = ((S.fanPh ?? 0) + dt * (S.fanRate ?? 1) * 0.85) % 1;
  const stroke = Math.sin(S.fanPh * Math.PI * 2);
  addArm(out, T, { hw: 9 * stroke, el: 4 * stroke }, S.fanW ?? 1);
  yk.fanTurn = 0.12 * stroke * (S.fanW ?? 1);
  // her sleeves' corners swing with each stroke (the sleeve's springs do the rest)
  // gliding: unhurried and upright, leaning into it only a little, her head level, the mist streaming out behind
  if (walkW > 0) {
    out.tilt = (out.tilt ?? 0) * (1 - walkW) + 3 * walkW;
    out.head -= 3 * walkW;
    out.chest -= 1 * walkW;
  }
  yk.trail = walkW;
  // her moments, floating at ease only (the clock is carried, so it never jumps as she stops and starts)
  const calm = still * ease * (a.calm ?? 1) * (1 - (a.ykBusy ?? 0));
  S.clock = (S.clock ?? 0) + dt * calm;
  const mo = momentAt(S.clock);
  const w = env(mo.u, mo.dur) * calm;
  let fanW = 1;
  let rate = 1 + 0.4 * walkW;
  if (w > 0.001) {
    const u = mo.u;
    if (mo.what === 'yawn') {
      // a long yawn, her head tipped back, hidden like a lady's: behind her fan when it's in her near hand, else behind
      // her near hand, cupped (a hand behind her would hide nothing)
      const y = sm01((u - 0.35) / 0.5) * sm01((2.2 - u) / 0.5);
      if (T === 'N') {
        mixArm(out, T, { sh: -96, el: 150, hw: -30 }, w);
        yk.fanTurn = mix0(yk.fanTurn, 0.95, w);
      } else {
        mixArm(out, R, { sh: -46, el: 150, hw: -16 }, w);
        hands[R] = blendShape(hands[R], 'cup', w);
      }
      out.head -= 9 * y * w;
      out.chest -= 2 * y * w;
      out.lift += 0.006 * y * w;
      fanW = 1 - w;
      if (w > 0.5) q.face = u > 0.4 && u < 2.1 ? 'yawn' : u >= 2.1 ? 'content' : 'drowsy';
    } else if (mo.what === 'doze') {
      // nodding off: her head sinking forward slowly, her fan arm going slack, her body sinking a little in the air;
      // then a start, awake again with a small spring, as if nothing happened
      const sink = sm01(u / 2.6);
      const jolt = u > 2.8 ? Math.exp(-(u - 2.8) * 5) * Math.sin((u - 2.8) * 14) : 0;
      const nod = u < 2.8 ? sink : Math.max(0, 1 - (u - 2.8) / 0.12) * 1;
      out.head += (13 * nod - 6 * jolt) * w;
      out.neckR += 3 * nod * w;
      out.chest += 2 * nod * w;
      out.lift -= 0.014 * nod * w;
      addArm(out, T, { el: -40 * nod, sh: 10 * nod }, w);
      addArm(out, R, { el: -20 * nod }, w);
      out.shrugN += 2.5 * Math.max(0, jolt) * w;
      out.shrugF += 2.5 * Math.max(0, jolt) * w;
      fanW = 1 - nod * w;
      rate = 1 - 0.7 * sink;
      if (nod > 0.2) hands[T] = blendShape('grip', 'limp', nod * 0.4 * w);
      if (w > 0.5) q.face = u < 0.9 ? 'drowsy' : u < 2.8 ? 'dozing' : u < 3.2 ? 'surprised' : 'drowsy';
    } else if (mo.what === 'bask') {
      // her face tipped up to the sun, eyes shut, smiling; her fan held up over her eyes as a sunshade
      const up = sm01((u - 0.2) / 0.7);
      out.head -= 11 * up * w;
      out.chest -= 1.5 * up * w;
      mixArm(out, T, T === 'N' ? { sh: -150, el: 96, hw: 10 } : { sh: -156, el: 96, hw: 10 }, up * w);
      fanW = 1 - up * w;
      yk.fanTurn = mix0(yk.fanTurn, -0.9, up * w);
      // her free hand drifting lazily
      addArm(out, R, { el: 8 * Math.sin(u * 2) }, w);
      if (w > 0.5) q.face = up > 0.5 ? 'content' : 'drowsy';
    }
  }
  S.fanW = (S.fanW ?? 1) + (fanW - (S.fanW ?? 1)) * Math.min(1, dt * 8);
  S.fanRate = (S.fanRate ?? 1) + (rate - (S.fanRate ?? 1)) * Math.min(1, dt * 4);
  // (at rest, her fan fingers resettle on it now and then, one after another)
  hands[T] = blendShape(hands[T], fingerWave('grip', (i) => -0.1 * Math.max(0, Math.sin(S.clock * 1.3 - i * 0.6)) * Math.max(0, Math.sin(S.clock * 0.41))), still * 0.8);
  return hands;
}
const mix0 = (v, to, w) => v + (to - v) * w;

// ---------- Her pose (her face, her hands, which hand holds her fan, her turn) ----------
// (at the side change, the fan hand's springs (fingers and sleeves) go with her hand to its new side)
function swapSides(a) {
  const st = a.mo.ykHandSt;
  if (st) {
    const n = {};
    for (const [k, v] of Object.entries(st)) n[k.replace(/^(s?)([FN])/, (_, s2, X) => `${s2}${other(X)}`)] = v;
    a.mo.ykHandSt = n;
  }
  const sl = a.mo.ykSl;
  if (sl) [sl.sF, sl.sN] = [sl.sN, sl.sF];
}
function pose(m, a, out) {
  if (a.mo) {
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    const hd = (a.mo.ykHold ??= { side: 'N', sx });
    if (hd.sx !== sx) {
      hd.side = other(hd.side);
      hd.sx = sx;
      swapSides(a);
    }
    a.ykHold = hd.side;
  }
  const q = (a.yk2 ??= {});
  q.face = 'drowsy';
  q.mouth = m.sayMouth ?? null;
  a.yk ??= { fanOpen: 1, fanTurn: 0 };
  if (!out || !a.mo) return;
  const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
  // (her mist's own carried clock)
  a.mo.ykMistPh = ((a.mo.ykMistPh ?? 0) + dt * (0.25 + 0.35 * (a.walkW ?? 0))) % 1;
  // (her snow fumes' own carried clock: each wisp rises over about two and a half seconds)
  a.mo.ykFumePh = ((a.mo.ykFumePh ?? 0) + dt * 0.4) % 1;
  const hands = ownAct(m, a, out, q);
  // her attacks, flinches and fall over her idle (moves.js), its gear onto her fan, sleeves, skirt and mist
  const T = a.ykHold ?? 'N';
  const mv = yukiMoves(m, a, out, T);
  a.ykBusy = mv?.w ?? 0;
  const yk = a.yk;
  yk.fanOpen = 1;
  yk.slF = 0;
  yk.slN = 0;
  yk.mist = 0;
  let flare = 0;
  if (mv) {
    if (mv.face && mv.w > 0.5) q.face = mv.face;
    const H = (a.mo.ykHB ??= {});
    // (a move's hand shapes cross-faded over a fifth of a second as its beats change them, never switched in a frame)
    const fade = (job, want) => {
      const e = (H[job] ??= { to: want, from: want, u: 1, last: want });
      if (e.to !== want) Object.assign(e, { from: e.last, to: want, u: 0 });
      e.u = Math.min(1, e.u + dt / 0.2);
      e.last = e.u >= 1 ? want : blendShape(e.from, want, sm01(e.u));
      return e.last;
    };
    if (mv.hands?.T) hands[T] = blendShape(hands[T], fade('T', mv.hands.T), mv.w);
    if (mv.hands?.R) hands[other(T)] = blendShape(hands[other(T)], fade('R', mv.hands.R), mv.w);
    if (mv.hands?.free && T === 'F') hands.N = blendShape(hands.N, fade('free', mv.hands.free), mv.w);
    const g = mv.gear ?? {};
    yk.fanOpen = 1 + ((g._open ?? 1) - 1) * mv.w;
    yk.fanTurn += (g._turn ?? 0) * mv.w;
    yk[`sl${T}`] = (g._slT ?? 0) * mv.w;
    yk[`sl${other(T)}`] = (g._slR ?? 0) * mv.w;
    yk.slN += (g._slN ?? 0) * mv.w;
    yk.mist = (g._mist ?? 0) * mv.w;
    flare = (g._flare ?? 0) * mv.w;
    a.ykFx = mv.fx;
  } else a.ykFx = null;
  q.front = turnAct(a, out);
  // (turning, her hands loosen a little with her arms, then close back)
  if (q.front > 0) for (const X of ['F', 'N']) hands[X] = blendShape(hands[X], 'open', midSwing(q.front) * 0.15);
  // (a turn flares her skirt; her sleeves fly out by their springs)
  a.yk.flare = 0.8 * midSwing(q.front ?? 0) + flare;
  HANDS.handRig(m, a, dt, hands);
}

// Her body is drawn live each frame, not from cached pieces, so the checks that read the piece log (tests/turns.test.js:
// how she turns, never squeezed, no jump where her drawing changes sides) would see only her head. While they listen,
// she logs a small mark on each joint and on her hem and obi, in the frame each is really drawn in. Nothing is drawn.
// [key (N/F the side), bone, joint name or a point in kid units]
const MARKS = [
  ['hand:N', 'handN', 'wrN'], ['hand:F', 'handF', 'wrF'], ['elbow:N', 'armNf', 'elN'], ['elbow:F', 'armFf', 'elF'],
  ['shoulder:N', 'armNu', 'shN'], ['shoulder:F', 'armFu', 'shF'], ['neck', 'head', 'neck'], ['hip', 'torso', 'hip'],
  ['hem:N', 'torso', [97.6, 130]], ['hem:F', 'torso', [60.4, 130]], ['hem', 'torso', [79, 131]], ['clasp', 'waistB', [83.4, 91.4]],
];
function logMarks(ctx, a, D) {
  if (!PIECE_LOG.on) return;
  for (const [k, bone, j] of MARKS) {
    // (her hem and clasp where they're drawn: come round to the middle as she faces us)
    const q = !Array.isArray(j) ? null : k === 'clasp' ? [W.claspX(a), j[1]] : k.startsWith('hem') ? [j[0] + W.hemShift(a), j[1]] : j;
    const p = q ? [(q[0] - D.J[D.PIV[bone]][0]) * D.SC, (q[1] - D.J[D.PIV[bone]][1]) * D.SC] : D.loc(j, bone);
    ctx.save();
    D.frame(ctx, a, bone);
    PIECE_LOG.list.push({ pc: { key: `yk:mark:${k}`, box: [p[0] - 1, p[1] - 1, p[0] + 1, p[1] + 1] }, m: ctx.getTransform(), a: 0 });
    ctx.restore();
  }
  // (her collar's top, where her neck comes up out of it, for the head check's posture test: tests/human-heads.test.js)
  ctx.save();
  D.frame(ctx, a, 'chest');
  const c = (x, y) => [(x - D.J.ribs[0]) * D.SC, (y - D.J.ribs[1]) * D.SC];
  const pts = [c(75.2, 69.6), c(80, 69.6), c(84.8, 69.6), c(84.8, 71.4), c(75.2, 71.4)];
  PIECE_LOG.list.push({ pc: { key: 'yk:collar', box: [-1, -1, 1, 1], P: { items: [{ path: { p: pts } }] } }, m: ctx.getTransform(), a: 0 });
  ctx.restore();
}
const DRESS = {
  id: 'yukionna',
  skin: { lt: L.skin[0], base: L.skin[1], sh: L.skin[2], deep: L.skin[3], ink: INK, guides: false, out: LW },
  liveHead: true,
  noMoves: true,
  // (her own skirt and mist in place of the spirit's wisp)
  hide: ['lower'],
  // (under everything: the mist she floats on, and her obi's bow behind her)
  // (her moves' little effects: the fan's breeze, the swat's swish, the yawn's snowy breath)
  // (each piece named for the part check, tools/partcheck.html: her sleeve is part of its arm, her kimono's top and
  // skirt one garment 'kimono', her far hand drawn in front of her while it holds the fan)
  fx: (ctx, m, a, S, matOf, D) => {
    if (shown('fumes')) W.fumes(ctx, a, D, true);
    if (shown('fx')) W.fx(ctx, a, D);
  },
  under2: (ctx, m, a, S, matOf, D) => {
    if (shown('mist')) W.mist(ctx, a, D);
    if (shown('fumes')) W.fumes(ctx, a, D, false);
    if (shown('bow')) {
      W.bow(ctx, a, 'line', D);
      W.bow(ctx, a, 'fill', D);
    }
  },
  under: {
    // (behind her whole body: the hair behind her head)
    armF: (ctx, a, mode, S, D) => shown('hairBack') && head(ctx, a, mode, D, 'back'),
  },
  over: {
    // (each sleeve over its arm)
    armF: (ctx, a, mode, S, D) => shown('armF') && W.sleeve(ctx, a, mode, D, 'F'),
    armN: (ctx, a, mode, S, D) => shown('armN') && W.sleeve(ctx, a, mode, D, 'N'),
    // (her skirt over the bottom of her body, then the kimono's top and the obi inside her outline)
    torsoSkin: (ctx, a, mode, S, D) => {
      if (shown('kimono')) {
        W.skirt(ctx, a, mode, D);
        W.top(ctx, a, mode, D);
      }
      if (shown('obi')) W.obi(ctx, a, mode, D);
      if (mode === 'fill') logMarks(ctx, a, D);
      // (her far hand holding the fan across her front)
      if ((a.ykHold ?? 'N') === 'F') {
        if (PARTVIEW.front) PARTVIEW.front.handF = 1;
        if (shown('fan')) W.fan(ctx, a, mode, D, 'F');
        if (shown('handF')) HANDS.hand(ctx, a, mode, 'F');
      }
    },
    head: (ctx, a, mode, S, D) => shown('head') && head(ctx, a, mode, D, 'front'),
    // (her hands; her fan in her near hand, her fingers closed over it)
    // (her far hand: drawn here behind her, unless it holds the fan across her front: then over her body, below)
    handFskin: (ctx, a, mode) => {
      if ((a.ykHold ?? 'N') !== 'F' && shown('handF')) HANDS.hand(ctx, a, mode, 'F');
    },
    handNskin: (ctx, a, mode, S, D) => {
      if ((a.ykHold ?? 'N') === 'N' && shown('fan')) W.fan(ctx, a, mode, D, 'N');
      if (shown('handN')) HANDS.hand(ctx, a, mode, 'N');
    },
    // (the chin's soft shadow on her neck)
    neckSkin: (ctx, a, mode, S, D) => shown('neck') && W.neck(ctx, a, mode, D),
  },
  // (the part check's join points: where each sleeve meets her body at the shoulder, top and underarm; her kimono's
  // waist either side, where its top meets its skirt under the obi)
  points: (a, D) => {
    const P = {};
    for (const k of ['N', 'F']) {
      const q = W.sleeveEnds(a, k);
      if (q) Object.assign(P, { [`top${k}`]: q.top, [`pit${k}`]: q.pit, [`cuff${k}`]: q.cuff });
    }
    const T = (x, y) => D.at(a, 'torso', [(x - D.J.hip[0]) * D.SC, (y - D.J.hip[1]) * D.SC]);
    P.waistF = T(D.J.navel[0] - 7.4, 94.6);
    P.waistN = T(D.J.navel[0] + 7.4, 94.6);
    return P;
  },
  pose,
  turn: TURN,
  // (her hands soft: they trail a little at the wrist)
  wristLag: 0.45,
};
const R = dressRig('spirit', DRESS);
const rig = R.rig;
// Her part checks (tools/partcheck.html, 2026-12-11): her far arm, back hair, bow and far hand (when it's behind her)
// under her body and kimono; each arm one shape with its sleeve, her kimono one shape; her face, obi and fan always
// seen (the player, 2026-12-10: "the fan gets hidden when she looks back"); each sleeve one cloth with her kimono at the
// shoulder, no line along the seam; her kimono's top and skirt one garment at the waist; all of it one cloth in one light.
const CHECKS = {
  lines: 'outer',
  under: [['armF', ['body', 'kimono']], ['handF', ['body', 'kimono']], ['hairBack', ['head', 'body', 'kimono']], ['bow', ['body', 'kimono']]],
  oneOf: [['armN'], ['armF'], ['kimono']],
  visible: [['head', 0.8, 'calm'], ['obi', 0.7, 'calm'], ['fan', 0.5, 'all']],
  joins: [
    ['shoulder N', ['armN', 'body', 'kimono'], [['topN', 'shN', 'pitN']], 3, { seamless: true }],
    ['shoulder F', ['armF', 'body', 'kimono'], [['topF', 'shF', 'pitF']], 3, { seamless: true }],
    ['elbow N', ['armN'], [['shN', 'elN', 'wrN']], 3],
    ['elbow F', ['armF'], [['shF', 'elF', 'wrF']], 3],
  ],
  garments: [
    ['kimono', [['waistF', 'waistN']]],
    [['armN', 'kimono'], [['topN', 'pitN']], { notch: false }],
    [['armF', 'kimono'], [['topF', 'pitF']], { notch: false }],
  ],
  cloth: [[['armN', 'armF', 'kimono']]],
};
export const YUKIONNA_ART = { pad: 16, walk: 8, idle: 8, attack: 5, stride: R.stride * BIGK, atkMs: [120, 420, 220, 260], draw: R.still, rig, noHop: true, checks: CHECKS };
export const YUKIONNA_SIZE = { w: Math.round(R.w * BIGK), h: Math.round(R.h * BIGK), speed: Math.round(R.speed * BIGK) };
