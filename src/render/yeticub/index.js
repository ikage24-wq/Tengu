// The Yeti Cub on screen (2026-12-09, Frozen Peak's "Let Me In"; concept tv/studio/concept/peak-lineup.png). It moves
// on its own copy of the creature base's rig (./base.js: its bones, waddle, springs), with its own moves and acts
// on top (./moves.js), and is painted part by part on those bones every frame by this painter:
//   - every part of it (./art.js) is a piece of the bosses' kit, cached as a picture at each level of detail and
//     placed on its bone; parts that make one shape (its chest and hips, each arm, each leg) are drawn outlines
//     first, then fills, so they read as one;
//   - its summer gear is never stiff (the player, 2026-12-09: "still stiff clothing, add more frames and motion"):
//     the swim ring rides its tummy on a spring, a beat behind, bobbing as it lands and tipping as it turns and
//     runs; the rubber duck nods on the ring; the water wings squash and stretch with every bounce and wobble a beat
//     behind its arms (and puff up when it blows into one); the goggles bounce on its forehead; its round ears
//     swing; its moves throw all of it about on purpose as well (a.yeti from its acts);
//   - the whole cub squashes and stretches about its feet (a.yeti.sq): it lands squashed, springs up stretched.
import { yetiRig } from './base.js';
import { clamp, drawPiece } from '../bossart/kit.js';
import { shown, noLines, PARTVIEW } from '../partview.js';
import { SIZE, JD, ARM_SHIFT, HEAD_C, earPiece, EAR_ROOT, headPiece, facePiece, gogglePiece, GOG, chestPiece, hipsPiece, tailPiece, upperArmPiece, forearmPiece, pawPiece, wingPiece, WING_AT, legPiece, shinPiece, footPiece, ringBackPiece, ringFrontPiece, RING, duckPiece, DUCK_ROOT, snowballPiece } from './art.js';
import { MOVES, POOL, yetiAct, yetiFx } from './moves.js';

// each bone's joint (design units)
const PIVOT = {
  torso: JD.hip, waistB: JD.navel, chest: JD.ribs, neckB: JD.stern, head: JD.neck,
  armFu: JD.shF, armFf: JD.elF, handF: JD.wrF, armNu: JD.shN, armNf: JD.elN, handN: JD.wrN,
  thighF: JD.hipF, shinF: JD.kneeF, footF: JD.ankF, thighN: JD.hipN, shinN: JD.kneeN, footN: JD.ankN,
};
// (design units to the rig's: the cub drawn SIZE times the base's, art.js)
const S3 = SIZE / 3;
// (a bone's matrix, as design units at rest to the rig's space now)
const boneM = (a, bone) => {
  const M = a.blMat(bone);
  const [px, py] = PIVOT[bone];
  return [M[0] * S3, M[1] * S3, M[2] * S3, M[3] * S3, M[4] - (M[0] * px + M[2] * py) * S3, M[5] - (M[1] * px + M[3] * py) * S3];
};
const apply = (M, [x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
const angOf = (M) => Math.atan2(M[1], M[0]);
// (frame M, then N in it)
const mul = (M, N) => [M[0] * N[0] + M[2] * N[1], M[1] * N[0] + M[3] * N[1], M[0] * N[2] + M[2] * N[3], M[1] * N[2] + M[3] * N[3], M[0] * N[4] + M[2] * N[5] + M[4], M[1] * N[4] + M[3] * N[5] + M[5]];
// draws `pc` (outline, fill or both) in the frame `M`, moved by `xf` first: { dx, dy } in design units, then turned
// `rot` and squashed `sx`, `sy` about `about`
function put(ctx, pc, M, mode, flash, xf = null) {
  ctx.save();
  ctx.transform(...M);
  if (xf) {
    ctx.translate(xf.dx ?? 0, xf.dy ?? 0);
    if (xf.about) {
      ctx.translate(xf.about[0], xf.about[1]);
      if (xf.rot) ctx.rotate(xf.rot);
      if (xf.sx != null || xf.sy != null) ctx.scale(xf.sx ?? 1, xf.sy ?? 1);
      ctx.translate(-xf.about[0], -xf.about[1]);
    }
  }
  if (mode !== 'fill' && !noLines()) drawPiece(ctx, pc, 'line');
  if (mode !== 'line') drawPiece(ctx, pc, 'fill', flash);
  ctx.restore();
}
// (a frame at point c turned `ang`, in design units)
const frameAt = (c, ang) => [Math.cos(ang) * S3, Math.sin(ang) * S3, -Math.sin(ang) * S3, Math.cos(ang) * S3, c[0], c[1]];

// Its face this moment: beaten, an act's face, hurt, else its grin with a blink now and then.
function faceOf(a, m) {
  if ((m?.hp ?? 1) <= 0 || a.face === 'dead') return 'dead';
  if (a.yeti?.face) return a.yeti.face;
  if (a.face === 'hurt' || (a.hurtAgo ?? 9) < 0.45) return 'hurt';
  const q = (a.t + ((m?.uid ?? 0) % 7) * 0.61) % 3.9;
  return q < 0.13 ? 'blink' : 'idle';
}

// The little springs: each part's swing a beat behind what carries it, kept per monster (`lim` its reach).
function spring(st, key, target, dt, k = 90, d = 9, lim = 0.9) {
  const s = (st[key] ??= { v: 0, x: 0 });
  if (!(dt > 0)) return s.x;
  const n = Math.min(4, Math.ceil(dt / 0.016));
  const h = Math.min(dt, 0.1) / n;
  for (let i = 0; i < n; i++) {
    s.v += ((target - s.x) * k - s.v * d) * h;
    s.x += s.v * h;
  }
  s.x = clamp(s.x, -lim, lim);
  return s.x;
}
const velOf = (st, key, v, dt) => {
  const o = st[key];
  st[key] = v;
  return o == null || !(dt > 0) ? 0 : (v - o) / dt;
};

function paintYeti(ctx, a) {
  if (!a.blMat) return;
  const m = a.m;
  const st = (a.mo.yt ??= {});
  const dt = Math.max(0, Math.min(0.05, a.now - (st.last ?? a.now)));
  st.last = a.now;
  const Y = a.yeti ?? {};
  const alpha = clamp(a.alpha ?? 1, 0, 1);
  const flash = clamp((a.flash ?? 0) * 6, 0, 0.85);
  const B = {};
  for (const n of Object.keys(PIVOT)) B[n] = boneM(a, n);
  const face = faceOf(a, m);

  // (the springs: how its body moves drives its gear, in design units a second)
  const hV = velOf(st, 'hA', angOf(B.head), dt);
  const wx = velOf(st, 'wx', B.waistB[4] / S3, dt);
  const wy = velOf(st, 'wy', B.waistB[5] / S3, dt);
  const wyA = velOf(st, 'wyv', wy, dt);
  const hy = velOf(st, 'hy', B.head[5] / S3, dt);
  const wa = velOf(st, 'wa', angOf(B.waistB), dt);
  const ear = spring(st, 'ear', clamp(-hV * 0.03 + hy * 0.002, -0.22, 0.22), dt, 110, 16, 0.3);
  const gog = spring(st, 'gog', clamp(hy * 0.007, -1.4, 1.4), dt, 160, 19, 2);
  // the ring: lags its tummy up and down a beat, tips as it turns and runs; settles in one soft overshoot
  // (2026-12-09, the player on the waddle: "too much jiggle": all the gear's springs damped near critical, and
  // driven less)
  const ringY = spring(st, 'ringY', clamp(wy * 0.011 + wyA * 0.0003, -2, 2) + (Y.ringY ?? 0), dt, 130, 17, 9);
  const ringR = spring(st, 'ringR', clamp(-wx * 0.0008 + wa * 0.07, -0.1, 0.1) + (Y.ringRot ?? 0), dt, 110, 15, 0.6);
  const duck = spring(st, 'duck', clamp(wy * 0.003 - ringR * 1 - wx * 0.0012, -0.3, 0.3) + (Y.duck ?? 0), dt, 70, 12);
  const ringXf = { dy: ringY, about: RING.c, rot: ringR };
  // the water wings: squash as it lands, stretch as it rises, wobble behind its arms
  const wings = {};
  for (const k of ['N', 'F']) {
    const av = velOf(st, `arm${k}`, angOf(B[`arm${k}u`]), dt);
    const q = spring(st, `wq${k}`, clamp(wy * 0.0008 + wyA * 0.00002, -0.1, 0.1), dt, 150, 18, 0.14);
    const r = spring(st, `wr${k}`, clamp(-av * 0.03, -0.2, 0.2), dt, 120, 16);
    wings[k] = { about: WING_AT(k), sx: 1 + q * 0.8, sy: 1 - q, rot: r };
  }

  const hands = Y.paws ?? {};
  const one = (n, pc, M, xf) => shown(n) && put(ctx, pc, M, 'both', flash, xf);
  const group = (list) => {
    const on = list.filter(([n]) => shown(n));
    if (!noLines()) for (const [, pc, M, xf] of on) put(ctx, pc, M, 'line', flash, xf);
    for (const [, pc, M, xf] of on) put(ctx, pc, M, 'fill', flash, xf);
  };
  const arm = (k) => {
    group([[`arm${k}`, upperArmPiece(k), B[`arm${k}u`]], [`arm${k}`, forearmPiece(k), B[`arm${k}f`]], [`arm${k}`, pawPiece(k, hands[k] ?? 'open'), B[`hand${k}`]]]);
    one(`wing${k}`, wingPiece(k, Y.puff?.[k] ?? 1), B[`arm${k}u`], wings[k]);
  };
  const leg = (k) => group([[`leg${k}`, legPiece(k), B[`thigh${k}`]], [`leg${k}`, shinPiece(k), B[`shin${k}`]], [`leg${k}`, footPiece(k), B[`foot${k}`]]]);
  // a snowball in its paws (between them, or in one); a thrown one is the effects'
  const ball = () => {
    if (!Y.ball || !shown('ball')) return;
    const pN = apply(B.handN, [JD.wrN[0] - 1, JD.wrN[1] + 5]);
    const pF = apply(B.handF, [JD.wrF[0] + 1, JD.wrF[1] + 5]);
    const c = Y.ball === 'N' ? pN : Y.ball === 'F' ? pF : [(pN[0] + pF[0]) / 2, (pN[1] + pF[1]) / 2 - 1];
    const s = Y.ballS ?? 1;
    put(ctx, snowballPiece(), frameAt(c, 0), 'both', flash, { about: [0, 0], sx: s, sy: s });
  };
  ctx.save();
  ctx.globalAlpha = alpha;
  // the whole cub squashed or stretched about its feet
  const sq = clamp(Y.sq ?? 0, -0.3, 0.3);
  if (Math.abs(sq) > 0.002) {
    const gx = B.torso[4];
    ctx.translate(gx, 0);
    ctx.scale(1 + sq * 0.7, 1 - sq);
    ctx.translate(-gx, 0);
  }
  // (where its parts join, for the part check: in canvas pixels, squash and all)
  if (PARTVIEW.points) {
    const T = ctx.getTransform();
    const mark = (n, bone, p) => {
      const q = T.transformPoint(new DOMPoint(...apply(B[bone], p)));
      PARTVIEW.points[n] = [q.x, q.y];
    };
    for (const k of ['N', 'F']) {
      mark(`sh${k}`, `arm${k}u`, JD[`sh${k}`]);
      mark(`el${k}`, `arm${k}f`, JD[`el${k}`]);
      mark(`wr${k}`, `hand${k}`, JD[`wr${k}`]);
      mark(`hip${k}`, `thigh${k}`, JD[`hip${k}`]);
      mark(`knee${k}`, `shin${k}`, JD[`knee${k}`]);
      mark(`ank${k}`, `foot${k}`, JD[`ank${k}`]);
    }
    mark('stern', 'chest', [0, -62]);
    mark('chin', 'head', [2, -66]);
  }

  // its head, squashed flat against something in front of it (the glass) about the front of its face
  const hs = clamp(Y.headSq ?? 0, 0, 1);
  const [ax, ay] = [26, -86];
  const H = hs > 0.002 ? mul(B.head, [1 - hs * 0.16, 0, 0, 1 + hs * 0.07, ax * hs * 0.16, -ay * hs * 0.07]) : B.head;
  // 1. behind it: its ears, its tail, its far arm, the ring's back half
  for (const k of ['F', 'N']) one('ears', earPiece(k), H, { about: EAR_ROOT[k], rot: ear * (k === 'N' ? 1 : 0.8) });
  one('tail', tailPiece(), B.torso, { about: [-14, -36], rot: Math.sin(a.t * 2.4) * 0.12 - clamp(wx * 0.002, -0.3, 0.3) });
  arm('F');
  if (Y.ball === 'F') ball();
  one('ring', ringBackPiece(), B.waistB, ringXf);
  // 2. its legs, then its round body over their tops
  leg('F');
  leg('N');
  group([['body', hipsPiece(), B.torso], ['body', chestPiece(), B.chest]]);
  // 3. the ring's front half, its duck nodding on it
  one('ring', ringFrontPiece(), B.waistB, ringXf);
  if (shown('duck')) {
    ctx.save();
    ctx.transform(...B.waistB);
    ctx.translate(0, ringY);
    ctx.translate(RING.c[0], RING.c[1]);
    ctx.rotate(ringR);
    ctx.translate(-RING.c[0], -RING.c[1]);
    put(ctx, duckPiece(), [1, 0, 0, 1, 0, 0], 'both', flash, { about: DUCK_ROOT, rot: duck });
    ctx.restore();
  }
  // 4. its head: fur, face, goggles
  one('head', headPiece(), H);
  one('face', facePiece(face), H);
  const down = clamp(Y.gogDown ?? 0, 0, 1);
  one('goggles', gogglePiece(), H, { dy: gog + down * 13.6, about: [(GOG[0][0] + GOG[1][0]) / 2, GOG[0][1]], sx: 1 + down * 0.04, sy: 1 + down * 0.04 });
  // 5. its near arm, over its body and the ring; a ball held in front
  if (Y.ball === 'both' || Y.ball === 'N') ball();
  arm('N');
  ctx.restore();
  if (shown('fx')) yetiFx(ctx, a, m, B, { apply, S3, mouth: apply(H, [5.6, -74]), face: apply(H, [26, -84]), head: apply(H, HEAD_C), pawN: apply(B.handN, [JD.wrN[0], JD.wrN[1] + 5]), pawF: apply(B.handF, [JD.wrF[0], JD.wrF[1] + 5]), ring: apply(B.waistB, RING.c), wingN: apply(B.armNu, WING_AT('N')), sq });
}

// its own fit of the base's joints: each arm moved out by ARM_SHIFT, in the base's units (by the upper arm's length
// against its own)
const fitArms = (J) => {
  const r = Math.hypot(J.elN[0] - J.shN[0], J.elN[1] - J.shN[1]) / Math.hypot(JD.elN[0] - JD.shN[0], JD.elN[1] - JD.shN[1]);
  for (const k of Object.keys(J)) {
    const q = /^(sh|el|wr|hand)(N|F)$/.exec(k);
    if (!q) continue;
    const d = ARM_SHIFT[q[2]];
    J[k] = [J[k][0] + d[0] * r, J[k][1] + d[1] * r];
  }
  return J;
};
const R = yetiRig((ctx, a) => paintYeti(ctx, a), { moves: MOVES, act: yetiAct, fit: fitArms, solo: true, size: SIZE });
// (the rig reads the monster through `a.m`)
const drawRig = R.rig.draw;
R.rig.draw = (ctx, m, a) => drawRig(ctx, m, Object.assign(a, { m }));
// Its part checks (tools/partcheck.html): each arm and leg one shape, the body one shape; the far arm and the legs
// under the body; the ears under the head.
const CHECKS = {
  under: [['armF', ['body']], ['legF', ['body']], ['legN', ['body']], ['ears', ['head']], ['tail', ['body']]],
  oneOf: [['armN'], ['armF'], ['legN'], ['legF'], ['body']],
  visible: [['duck', 0.8, 'calm'], ['goggles', 0.85, 'calm']],
  poses: [
    { pose: { shN: -150, elN: 20, shF: 150, elF: -20 } },
    { pose: { shN: -90, elN: 10, shF: 90, elF: -10 } },
    { pose: { shN: -60, elN: 80, shF: 50, elF: -70 } },
  ],
  joins: [
    ['elbow N', ['armN'], [['shN', 'elN', 'wrN']], 3],
    ['elbow F', ['armF'], [['shF', 'elF', 'wrF']], 3],
    ['knee N', ['legN'], [['hipN', 'kneeN', 'ankN']], 3],
    ['knee F', ['legF'], [['hipF', 'kneeF', 'ankF']], 3],
    ['neck', ['body', 'head'], [['stern', 'chin']], 3, { seamless: false }],
  ],
};
export const YETICUB_ART = { pad: 12, walk: 8, idle: 8, attack: 5, stride: R.stride, atkMs: [110, 180, 340, 240], draw: R.still, rig: R.rig, noHop: true, ownFall: true, checks: CHECKS };
export const YETICUB_SIZE = { w: 30, h: Math.round(R.H * 0.95), speed: R.speed };
export const YETICUB_POOL = POOL;
