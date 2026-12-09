// The Blizzard Ermine on screen (2026-12-09, Frozen Peak; concept tv/studio/concept/peak-lineup.png). It moves on its
// own copy of the creature base's rig (./base.js: its bones and springs), with its own moves and acts on top
// (./moves.js), and is painted part by part on those bones every frame by this painter:
//   - every fixed part of it (./art.js) is a piece of the bosses' kit, cached as a picture and placed on its bone;
//     parts that make one shape (its chest and hips, each arm, each leg) are drawn outlines first, then fills;
//   - its scarf is live, never stiff: the board under its feet rides a swell, tips and bends as its acts throw it;
//     the strand from its collar down to the board's tail sags and swings; the loose end flutters out behind in the
//     wind in a travelling wave, a beat behind everything (the sway kit's springs), and lashes out as a whip;
//   - its long thin tail is a sprung chain, whipping a beat behind its body; its ears and goggles bounce.
import { ermineRig } from './base.js';
import { clamp, cr, poly, ribbon, rgba, lin, drawPiece, Painter } from '../bossart/kit.js';
import { shown, noLines, PARTVIEW } from '../partview.js';
import { spring, velOf, chain } from '../bossart/sway.js';
import { turnState } from '../mobs/turnkit.js';
import { blinker, faceSwitch } from '../bossart/face.js';
import { JD, ARM_SHIFT, C, LW, HEAD_C, headPiece, earPiece, EAR_ROOT, facePiece, ER_FACE_TABLE, gogglePiece, GOG, hipsPiece, chestPiece, upperArmPiece, forearmPiece, pawPiece, thighPiece, shinPiece, footPiece, TAIL_ROOT, TAIL_SEG, tailPath, collarPiece, KNOT } from './art.js';
import { MOVES, POOL, ermineAct, ermineFx } from './moves.js';

// each bone's joint (design units)
const PIVOT = {
  torso: JD.hip, waistB: JD.navel, chest: JD.ribs, neckB: JD.stern, head: JD.neck,
  armFu: JD.shF, armFf: JD.elF, handF: JD.wrF, armNu: JD.shN, armNf: JD.elN, handN: JD.wrN,
  thighF: JD.hipF, shinF: JD.kneeF, footF: JD.ankF, thighN: JD.hipN, shinN: JD.kneeN, footN: JD.ankN,
};
const S3 = 1 / 3;
const boneM = (a, bone) => {
  const M = a.blMat(bone);
  const [px, py] = PIVOT[bone];
  return [M[0] * S3, M[1] * S3, M[2] * S3, M[3] * S3, M[4] - (M[0] * px + M[2] * py) * S3, M[5] - (M[1] * px + M[3] * py) * S3];
};
const apply = (M, [x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
const angOf = (M) => Math.atan2(M[1], M[0]);
// (a point in the rig's space, in design units)
const des = ([x, y]) => [x / S3, y / S3];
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
// (a live drawing, in design units in the rig's space: built each frame, outlines then fills)
function live(ctx, build, flash) {
  const P = new Painter({ out: C.ink, lw: LW });
  build(P);
  ctx.save();
  ctx.scale(S3, S3);
  const k = Math.abs(ctx.getTransform().a) || 1;
  P.paint(ctx, k, noLines() ? 'fill' : 'both');
  if (flash > 0) {
    ctx.globalAlpha = flash;
    ctx.fillStyle = '#ffffff';
    for (const it of P.items) if (it.line) ctx.fill(it.path);
  }
  ctx.restore();
}

// ---------- the scarf ----------
// A line smoothed and measured: points, and each one's share of the way along.
function measured(pts, n = 6) {
  const c = cr(pts, false, n);
  const acc = [0];
  for (let i = 1; i < c.length; i++) acc.push(acc[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const L = acc[acc.length - 1] || 1;
  return { c, u: acc.map((v) => v / L), L };
}
// the part of a measured line between shares u0 and u1
function slice(M, u0, u1) {
  const at = (u) => {
    let i = 1;
    while (i < M.u.length - 1 && M.u[i] < u) i++;
    const k = (u - M.u[i - 1]) / (M.u[i] - M.u[i - 1] || 1);
    return [M.c[i - 1][0] + (M.c[i][0] - M.c[i - 1][0]) * k, M.c[i - 1][1] + (M.c[i][1] - M.c[i - 1][1]) * k];
  };
  const out = [at(u0)];
  for (let i = 0; i < M.u.length; i++) if (M.u[i] > u0 && M.u[i] < u1) out.push(M.c[i]);
  out.push(at(u1));
  return out;
}
// A knitted strip along `pts`: red, cream stripes across it every `every` design units (sliding along by `phase`), a
// soft shade along its lower edge; w(u) its half-width. Outlined as one.
function knit(P, pts, w, { every = 7, phase = 0 } = {}) {
  const M = measured(pts);
  const s = P.add(poly(ribbon(M.c, w, { n: 1 })), C.red, true, { lc: C.scarfInk });
  const n = Math.max(1, Math.round(M.L / every));
  const ph = ((phase % 1) + 1) % 1;
  for (let i = -1; i < n; i++) {
    const a = Math.max(0, (i + 0.5 + ph) / n);
    const b = Math.min(1, (i + 1 + ph) / n);
    if (b - a < 0.01) continue;
    P.detail(poly(ribbon(slice(M, a, b), (v) => w(a + (b - a) * v) + 0.8, { n: 1, caps: false })), C.cream, { clip: s });
  }
  P.band(s, M.c.map(([x, y]) => [x, y + 1.6]), () => 0.9, rgba(C.redD, 0.35), { blur: 0.5 });
  P.band(s, M.c.map(([x, y]) => [x, y - 1.4]), () => 0.5, rgba('#ffffff', 0.3), { blur: 0.4 });
  return { s, M };
}
// its fringe: little round-ended tassels off an end, `dir` the way the strip runs out there
function fringe(P, end, dir, w, sway = 0) {
  const nx = -Math.sin(dir);
  const ny = Math.cos(dir);
  for (let i = -1; i <= 1; i++) {
    const r = [end[0] + nx * i * w * 0.62, end[1] + ny * i * w * 0.62];
    const an = dir + sway * (1 + Math.abs(i) * 0.3) + i * 0.16;
    const tip = [r[0] + Math.cos(an) * 3.8, r[1] + Math.sin(an) * 3.8];
    P.add(poly(ribbon([r, [(r[0] + tip[0]) / 2 + nx * 0.3, (r[1] + tip[1]) / 2], tip], (u) => 0.9 - u * 0.25, { n: 3 })), i === 0 ? C.cream : C.red, true, { lc: C.scarfInk });
  }
}

// Its face this moment: beaten, an act's face, hurt, else idle.
function faceOf(a, m) {
  if ((m?.hp ?? 1) <= 0) return 'dizzy';
  if (a.er?.face) return a.er.face;
  if (a.face === 'hurt' || (a.hurtAgo ?? 9) < 0.45) return 'hurt';
  return 'idle';
}

// how far its face is drawn turned to its front: slid back to the middle as it comes round to face us
const FACE_OFF = 3.6;

function paintErmine(ctx, a) {
  if (!a.blMat) return;
  const m = a.m;
  const st = (a.mo.er ??= {});
  const dt = Math.max(0, Math.min(0.05, a.now - (st.last ?? a.now)));
  st.last = a.now;
  const Y = a.er ?? { paws: {}, fx: [] };
  const alpha = clamp(a.alpha ?? 1, 0, 1);
  const flash = clamp((a.flash ?? 0) * 6, 0, 0.85);
  const B = {};
  for (const n of Object.keys(PIVOT)) B[n] = boneM(a, n);
  // (turning round: its loose springs turned over with the drawing; f how far round it is)
  const { f } = turnState(st, a, dt, { springs: ['ear', 'gog', 'strandX', 'bAng', 'loose0', 'loose1', 'loose2', 'loose3', 'tail0', 'tail1', 'tail2', 'tail3', 'tail4'] });
  const spin = Math.sin(Math.PI * clamp(Y.spin ?? 0, 0, 1));
  const fr = Math.max(f, spin);
  const FS = faceSwitch(st, faceOf(a, m), dt, ER_FACE_TABLE, { blink: (m?.hp ?? 1) > 0 ? blinker(st, a) : 0 });

  // (how its body moves, driving its loose bits; design units a second)
  const hV = velOf(st, 'hA', angOf(B.head), dt);
  const hy = velOf(st, 'hy', B.head[5] / S3, dt);
  const cx = velOf(st, 'cx', B.chest[4] / S3, dt);
  const cy = velOf(st, 'cy', B.chest[5] / S3, dt);
  const mv = velOf(st, 'mx', m?.x ?? 0, dt);
  const fwd = Math.abs(mv) > 300 ? 0 : clamp(mv * (a.turnSx ?? m?.dir ?? 1) * 3, -400, 400);
  const ear = spring(st, 'ear', clamp(-hV * 0.03 + hy * 0.002, -0.22, 0.22), dt, 110, 16, 0.3);
  const gog = spring(st, 'gog', clamp(hy * 0.007, -1.4, 1.4), dt, 160, 19, 2);
  const one = (n, pc, M, xf) => shown(n) && put(ctx, pc, M, 'both', flash, xf);
  const group = (list) => {
    const on = list.filter(([n]) => shown(n));
    if (!noLines()) for (const [, pc, M, xf] of on) put(ctx, pc, M, 'line', flash, xf);
    for (const [, pc, M, xf] of on) put(ctx, pc, M, 'fill', flash, xf);
  };
  const arm = (k) => group([[`arm${k}`, upperArmPiece(k), B[`arm${k}u`]], [`arm${k}`, forearmPiece(k), B[`arm${k}f`]], [`arm${k}`, pawPiece(k), B[`hand${k}`]]]);
  const leg = (k) => group([[`leg${k}`, thighPiece(k), B[`thigh${k}`]], [`leg${k}`, shinPiece(k), B[`shin${k}`]], [`leg${k}`, footPiece(k), B[`foot${k}`], { dx: -2.5 * fr }]]);

  // ---- the board: under its feet, between their soles ----
  const soleN = des(apply(B.footN, [JD.ankN[0] + 2.4, JD.ankN[1] + 8]));
  const soleF = des(apply(B.footF, [JD.ankF[0] + 2.4, JD.ankF[1] + 8]));
  const bc = [(soleN[0] + soleF[0]) / 2, Math.max(soleN[1], soleF[1]) + 2.2 - (Y.boardLift ?? 0)];
  const bAng = clamp(Y.board ?? 0, -0.7, 0.7) + spring(st, 'bAng', clamp(-cx * 0.0012, -0.12, 0.12), dt, 70, 11);
  const bend = clamp(Y.boardBend ?? 0, -0.5, 1);
  // (seen end-on as it faces us: shorter, more of its top showing)
  const half = 27 * (1 - 0.68 * fr);
  st.swell = ((st.swell ?? 0) + dt * (3 + Math.abs(fwd) * 0.02)) % (Math.PI * 128);
  const boardPts = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    const x = -half + 2 * half * u;
    const k = (x / half) ** 2;
    // (its nose (+x) curled up more than its tail, a swell running back along it)
    const y = -k * (3 + bend * 5) - (u > 0.8 ? (u - 0.8) * 22 : 0) * (1 - fr) + Math.sin(u * 5 - st.swell) * 0.7 * (1 - fr);
    boardPts.push([bc[0] + Math.cos(bAng) * x - Math.sin(bAng) * y, bc[1] + Math.sin(bAng) * x + Math.cos(bAng) * y]);
  }
  const bw = (u) => 3.6 + 0.8 * Math.sin(Math.PI * u) + fr * 2;
  const tailEnd = boardPts[0];
  const nose = boardPts[8];
  const board = () => shown('board') && live(ctx, (P) => {
    knit(P, boardPts, bw, { every: 6.4, phase: st.swell * 0.05 });
  }, flash);

  // ---- the strand from the back of its collar down to the board's tail ----
  const nape = des(apply(B.chest, [-9 + 9 * fr, -62]));
  const sx = spring(st, 'strandX', clamp(-cx * 0.02 - fwd * 0.01, -6, 6), dt, 50, 7, 8);
  const strand = () => shown('scarf') && live(ctx, (P) => {
    // (billowing out behind its back, then sweeping down and forward into the board's tail, so it reads as one scarf)
    const back = [(Math.min(nape[0], tailEnd[0]) - 12 + sx) * (1 - fr) + nape[0] * fr, nape[1] + (tailEnd[1] - nape[1]) * 0.45];
    const t0 = boardPts[0];
    const t1 = boardPts[1];
    const dir = [t0[0] - t1[0], t0[1] - t1[1]];
    knit(P, [nape, [nape[0] - 7 + sx * 0.5, nape[1] + 5], back, [t0[0] + dir[0] * 1.4 - 3, t0[1] + dir[1] * 1.4 - 4], [t0[0] + dir[0] * 0.3, t0[1] + dir[1] * 0.3], t1], (u) => 3.2 + 0.4 * u, { every: 6.4, phase: 0.3 });
  }, flash);

  // ---- the loose end: out from the knot, fluttering behind in the wind; lashed forward as a whip ----
  const knot = des(apply(B.chest, [KNOT[0] - 9 * fr, KNOT[1]]));
  const whip = clamp(Y.whip ?? 0, -0.3, 1.1);
  const raise = Y.tailRaise ?? 0;
  st.flut = ((st.flut ?? 0) + dt * (7 + Math.abs(fwd) * 0.03)) % (Math.PI * 128);
  // (its root's swing: blown back by moving, lifted by rising, thrown by the whip; each joint a beat behind)
  const goal = clamp(-fwd * 0.004 + cy * 0.004, -0.5, 0.5) + whip * -3.35 - raise * 0.5;
  const LA = chain(st, 'loose', goal, dt, { n: 4, k: whip > 0.05 ? 520 : 70, d: whip > 0.05 ? 26 : 8, loosen: 0.85, lim: 4 });
  const loosePts = [knot];
  let ang = Math.PI * (1.1 - 0.6 * fr) + angOf(B.chest) * 0.5;
  const segL = 8.4 + whip * 3;
  for (let i = 0; i < 4; i++) {
    ang += LA[i] + (0.1 * (1 - clamp(whip, 0, 1)) + Math.sin(st.flut - i * 1.1) * (0.22 + i * 0.05) * (1 - clamp(whip, 0, 1) * 0.7)) * (1 - fr);
    const p = loosePts[loosePts.length - 1];
    loosePts.push([p[0] + Math.cos(ang) * segL, p[1] + Math.sin(ang) * segL]);
  }
  const looseTip = loosePts[4];
  const loose = () => shown('scarf') && live(ctx, (P) => {
    knit(P, loosePts, (u) => 3 + u * 0.5, { every: 6, phase: -st.flut * 0.04 });
    fringe(P, looseTip, ang, 3.4, Math.sin(st.flut * 1.4) * 0.3);
  }, flash);

  // ---- its tail: a sprung chain from its rump, curving back and up, its tip black ----
  const root = des(apply(B.torso, [TAIL_ROOT[0] * (1 - fr), TAIL_ROOT[1]]));
  const TA = chain(st, 'tail', clamp(fwd * 0.002 - cy * 0.003, -0.5, 0.5), dt, { n: 5, k: 60, d: 7, loosen: 0.82, lim: 1.6 });
  st.tw = ((st.tw ?? 0) + dt * 2.2) % (Math.PI * 128);
  const tailPts = [root];
  let ta = Math.PI * (1.04 + 0.46 * fr) + angOf(B.torso) * 0.6;
  for (let i = 0; i < TAIL_SEG.length; i++) {
    ta += TA[i] + (0.24 + Math.sin(st.tw - i * 0.9) * 0.1) * (1 - fr);
    const p = tailPts[tailPts.length - 1];
    tailPts.push([p[0] + Math.cos(ta) * TAIL_SEG[i], p[1] + Math.sin(ta) * TAIL_SEG[i]]);
  }
  const tail = () => shown('tail') && live(ctx, (P) => {
    const M = measured(tailPts);
    const s = P.add(tailPath(M.c), lin(root[0], root[1] - 4, root[0], root[1] + 4, [[0, C.furL], [1, C.furD]]));
    const tip = slice(M, 0.7, 1);
    P.detail(poly(ribbon(tip, () => 6, { n: 1, caps: true })), lin(...tip[0], ...tip[tip.length - 1], [[0, C.tipL], [0.35, C.tip], [1, C.tip]]), { clip: s });
    P.band(s, slice(M, 0, 0.7).map(([x, y]) => [x, y + 1.2]), () => 0.8, rgba(C.furDD, 0.5), { blur: 0.4 });
  }, flash);

  ctx.save();
  ctx.globalAlpha = alpha;
  // the whole ermine squashed or stretched about the board under its feet
  const sq = clamp(Y.sq ?? 0, -0.3, 0.3);
  if (Math.abs(sq) > 0.002) {
    const gx = B.torso[4];
    const gy = bc[1] * S3;
    ctx.translate(gx, gy);
    ctx.scale(1 + sq * 0.7, 1 - sq);
    ctx.translate(-gx, -gy);
  }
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
    mark('chin', 'head', [2, -70]);
  }
  const H = B.head;
  const faceDx = -FACE_OFF * fr;
  // 1. behind it: the loose end and the strand, its tail, its far ear, its far arm
  loose();
  strand();
  tail();
  one('ears', earPiece('F'), H, { about: EAR_ROOT.F, rot: ear * 0.8 });
  arm('F');
  // 2. the board, its legs on it, its body over their tops, the collar
  board();
  leg('F');
  leg('N');
  // (its near haunch is part of its body's shape: a stoat's round hind leg bulging at its bottom)
  group([['body', hipsPiece(), B.torso], ['body', chestPiece(), B.chest], ['body', thighPiece('N'), B.thighN, { dx: -8.2 * fr }]]);
  one('scarf', collarPiece(fr), B.chest);
  // 3. its head: fur, near ear, face, goggles
  one('head', headPiece(), H);
  one('ears', earPiece('N'), H, { about: EAR_ROOT.N, rot: ear });
  one('face', facePiece(FS.name, FS.lid, FS.grow), H, { dx: faceDx });
  const down = clamp(Y.gogDown ?? 0, 0, 1);
  one('goggles', gogglePiece(), H, { dx: -3.9 * fr, dy: gog + down * 14.2, about: [(GOG.L[0] + GOG.R[0]) / 2, GOG.y], sx: 1 + down * 0.05, sy: 1 + down * 0.05 });
  // 4. its near arm, over its body
  arm('N');
  ctx.restore();
  if (shown('fx')) {
    const r = (p) => [p[0] * S3, p[1] * S3];
    ermineFx(ctx, a, m, { head: apply(H, HEAD_C), nose: apply(H, [6, -79]), body: apply(B.chest, [0, -52]), board: r(nose), whip: r(looseTip) });
  }
}

// its own fit of the base's joints: each arm moved by ARM_SHIFT (in the base's units)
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
const R = ermineRig((ctx, a) => paintErmine(ctx, a), { moves: MOVES, act: ermineAct, fit: fitArms, solo: true });
// (the rig reads the monster through `a.m`)
const drawRig = R.rig.draw;
R.rig.draw = (ctx, m, a) => drawRig(ctx, m, Object.assign(a, { m }));
// Its part checks (tools/partcheck.html): each arm and leg one shape, the body one shape; the far arm under the body.
const CHECKS = {
  under: [['armF', ['body']], ['legF', ['body']], ['tail', ['body']]],
  oneOf: [['armN'], ['armF'], ['legN'], ['legF'], ['body']],
  visible: [['goggles', 0.85, 'calm']],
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
export const ERMINE_ART = { pad: 14, walk: 8, idle: 8, attack: 5, stride: R.stride, atkMs: [110, 180, 340, 240], draw: R.still, rig: R.rig, noHop: true, ownFall: true, checks: CHECKS };
export const ERMINE_SIZE = { w: 30, h: Math.round(R.H * 1.05), speed: R.speed };
export const ERMINE_POOL = POOL;
