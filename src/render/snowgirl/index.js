// The Snow Girl on screen (2026-12-09, Frozen Peak's snow women; concept tv/studio/concept/peak-lineup.png). She
// moves on her own copy of the kid base's rig (./base.js: its bones, steps, springs), with her own moves and acts on
// top (./moves.js), and is painted part by part on those bones every frame by this painter:
//   - every part of her (./art.js) is a piece of the bosses' kit, cached as a picture at each level of detail and
//     placed on its bone; parts that make one shape (each sleeve with its hand, each leg, her coat) are drawn
//     outlines first, then fills, so they read as one;
//   - her clothes are never stiff (the player, 2026-12-09: the Lamia's clothes were good but "still stiff, add
//     more frames and motion"): her coat's skirt is cloth, built live every frame from seven points along its hem,
//     each a little weight on its own spring (the corners looser than the middle, so a swing ripples across it),
//     hanging from her waist: it trails as she walks and swings on past when she stops, her knees push it out as
//     they step, it flares as she spins and lands, and its coral lining shows inside as it lifts; her sleeves puff
//     and settle a beat behind her arms; her kasa sways on her head and bounces as she lands, the snow on its tip
//     squashing; the cocktail umbrella in the snow swings on its own looser spring; her chin cord swings under her
//     chin; her side locks swing; her collar bounces; her moves throw all of it about on purpose as well (a.sg).
import { snowRig } from './base.js';
import { clamp, lerp, drawPiece } from '../bossart/kit.js';
import { shown, noLines, PARTVIEW } from '../partview.js';
import { HC, skinPiece, facePiece, SG_FACE_TABLE, browPiece, backPiece, fringePiece, lockPiece, LOCK_ROOT, FRINGE_ROOT, MOUTH_AT } from './head.js';
import { turnState } from '../mobs/turnkit.js';
import { blinker, faceSwitch } from '../bossart/face.js';
import { spring, velOf, feel, hang } from '../bossart/sway.js';
import { apply, angOf, putM, gradIn, rippleK, kneePush, hemWeight, hemState, sleevePuff } from '../bossart/cloth.js';
import { JD, HEAD_LIFT, C, hatPiece, HAT, snowCapPiece, SNOW_FOOT, umbrellaPiece, HAT_TIP, coatTopPiece, coatFront, FRONT_X, COAT_SIDES, COAT_GRAD, collarPiece, skirtPainter, skirtLining, upperSleevePainter, foreSleevePainter, handPiece, thighPiece, shinPiece, footPiece, conePiece, CONE_TOP, icePiece, neckPiece } from './art.js';
import { MOVES, POOL, snowAct, snowFx } from './moves.js';

// each bone's joint (design units)
const PIVOT = {
  torso: JD.hip, waistB: JD.navel, chest: JD.ribs, neckB: JD.stern, head: JD.neck,
  armFu: JD.shF, armFf: JD.elF, handF: JD.wrF, armNu: JD.shN, armNf: JD.elN, handN: JD.wrN,
  thighF: JD.hipF, shinF: JD.kneeF, footF: JD.ankF, thighN: JD.hipN, shinN: JD.kneeN, footN: JD.ankN,
};
const S3 = 1 / 3;
// her near shoulder's seam (design units: the corner on her chest, the sleeve's top and inner armpit on her upper arm)
const SHOULDER_SEAM = { corner: [11.2, -60.2], top: [12.4, -58.4], pit: [9.2, -52.2] };
// (where her near sleeve's outline is left off: inside her coat's shoulder, down to the armpit, kept a little in from
// the coat's own edge so her outline round the shoulder stays; on her chest)
const COAT_SEAM = [[-17.8, -42.6], [19.6, -42.6]];
// (her far shoulder's seam: down the coat's own edge from her collar to her armpit, where her far sleeve comes out
// from behind it; there sleeve and coat are one cloth too, the coat's outline never drawn across the sleeve's root)
const SHOULDER_SEAM_F = { corner: [-11.4, -60.3], mid: [-15.2, -57.8], pit: [-17, -52.4] };
const SEAM_ZONE_F = [[-5.6, -62.4], [-12.6, -61.8], [-16.8, -58.8], [-19.4, -53.8], [-19.2, -51.2], [-7.6, -51.2]];
const SEAM_ZONE = [[5.6, -62], [12.4, -60.2], [16.2, -57.6], [17.8, -53.6], [17.4, -51.2], [7.6, -51.2]];
const boneM = (a, bone) => {
  const M = a.blMat(bone);
  const [px, py] = PIVOT[bone];
  return [M[0] * S3, M[1] * S3, M[2] * S3, M[3] * S3, M[4] - (M[0] * px + M[2] * py) * S3, M[5] - (M[1] * px + M[3] * py) * S3];
};
const DESIGN = [S3, 0, 0, S3, 0, 0];
// (a point in the rig's space, in design units)
const des = (p) => [p[0] / S3, p[1] / S3];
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
  if (pc.live) {
    // (a live painter, built this frame: painted straight on, at the screen's own scale)
    const T = ctx.getTransform?.();
    const k = T ? Math.hypot(T.a, T.b) : 3;
    if (mode !== 'fill' && !noLines()) pc.live.paint(ctx, k, 'line');
    if (mode !== 'line') {
      pc.live.paint(ctx, k, 'fill');
      if (flash > 0.01 && pc.path) {
        ctx.globalAlpha *= flash;
        ctx.fillStyle = '#ffffff';
        ctx.fill(pc.path);
      }
    }
  } else {
    if (mode !== 'fill' && !noLines()) drawPiece(ctx, pc, 'line');
    if (mode !== 'line') drawPiece(ctx, pc, 'fill', flash);
  }
  ctx.restore();
}
const frameAt = (c, ang) => [Math.cos(ang) * S3, Math.sin(ang) * S3, -Math.sin(ang) * S3, Math.cos(ang) * S3, c[0], c[1]];

// Her face this moment: beaten, an act's face, hurt, else her look (her blinks: render/bossart/face.js, in the painter).
function faceOf(a, m) {
  if ((m?.hp ?? 1) <= 0 || a.face === 'dead') return 'dizzy';
  if (a.sg?.face) return a.sg.face;
  if (a.face === 'hurt' || (a.hurtAgo ?? 9) < 0.45) return 'hurt';
  return 'idle';
}

// ---------- her coat's skirt: seven weights on springs along its hem ----------
// At rest (on her hips, design units): the waist's ends, and the hem far to near (its front edge, lowest in the
// middle, nearest you).
const WAIST = [[-18.6, -43.4], [20.9, -43.4]];
const HEM_N = 7;
const HEM = Array.from({ length: HEM_N }, (_, i) => {
  const w = i / (HEM_N - 1);
  return [-21.6 + 46.2 * w, -12.8 + 1.6 * Math.sin(Math.PI * w)];
});
// (how stiff each weight's spring is: the corners looser, so a swing starts in the middle and ripples out)
const HEM_K = rippleK(HEM_N, 95, 57);
function hemNow(st, B, a, Y, dt, fwd) {
  // where each weight hangs now: carried by her hips, drawn down a little towards straight below her waist
  // (cloth hangs: tipping her hips swings it less than them), pushed by her knees, flared, lifted
  const hang = clamp(Y.hang ?? 0.35, 0, 1);
  const wm = apply(B.torso, [1.2, -43.4]);
  const kn = ['N', 'F'].map((k) => {
    const now = des(apply(B[`thigh${k}`], JD[`knee${k}`]));
    const rest = des(apply(B.torso, JD[`knee${k}`]));
    return { x: JD[`knee${k}`][0], d: [now[0] - rest[0], now[1] - rest[1]] };
  });
  const flare = clamp(Y.flare ?? 0, -0.3, 1.6);
  const lift = Y.hemLift ?? 0;
  const wind = clamp(-fwd * 0.03, -4.5, 4.5) + (Y.hemWind ?? 0);
  const out = [];
  for (let i = 0; i < HEM_N; i++) {
    const w = i / (HEM_N - 1);
    const [hx, hy] = HEM[i];
    // (carried partly by her hips, partly by her chest: a coat hangs from the shoulders, so when she bends at the
    // waist the whole skirt swings round with her and the bend is shared down its side, never folded in at the waist)
    const cH = des(apply(B.torso, [hx, hy]));
    const cC = des(apply(B.chest, [hx, hy]));
    // (her back most: when she bends forward the back of her coat rides up and out over her bottom)
    const cw = 0.75 - 0.35 * w;
    const carried = [lerp(cH[0], cC[0], cw), lerp(cH[1], cC[1], cw)];
    const below = [wm[0] / S3 + (hx - 1.2), wm[1] / S3 + (hy + 43.4)];
    let tx = carried[0] + (below[0] - carried[0]) * hang;
    let ty = carried[1] + (below[1] - carried[1]) * hang;
    const [px, py] = kneePush(hx, kn);
    tx += px;
    ty += py;
    const side = (w - 0.5) * 2;
    tx += side * flare * 7 + wind * (0.6 + 0.4 * Math.abs(side));
    ty += -flare * (2 + 3.4 * Math.abs(side)) - lift * (0.6 + 0.4 * Math.abs(side));
    // (sprung there, caught softly within a hand's width: a hit or a teleport can't fling it off, or fold her side
    // in at the waist)
    const s = hemWeight(hemState(st, 'hem', i, tx, ty), tx, ty, dt, HEM_K[i]);
    out.push([s.x, Math.min(s.y, -1.5)]);
  }
  // (its waist hangs from her chest, as its top does: a coat hangs from the shoulders, so top and skirt never shift
  // apart; her hips and knees move its hem)
  return { hem: out, flare, waist: WAIST.map((p) => des(apply(B.chest, p))) };
}

function paintSnowGirl(ctx, a) {
  if (!a.blMat) return;
  const m = a.m;
  const st = (a.mo.sgP ??= {});
  const dt = Math.max(0, Math.min(0.05, a.now - (st.last ?? a.now)));
  st.last = a.now;
  const Y = a.sg ?? {};
  // (turning round: `f` how far round to face us she is; the moment her drawing changes sides (a.turnSx), every
  // loose part's swing is turned over with it, so on screen it swings straight on through)
  // (render/mobs/turnkit.js; `fc`: her cone's straightening follows her hand, which comes back from the middle a beat
  // behind the turn, so it's let go slowly; `swing`: her hair, hat, cord and hem swing out behind the turn)
  const { f, fc, swing } = turnState(st, a, dt, { springs: ['hatR', 'umbR', 'fringeR', 'cordX', 'iceR', 'pNr', 'pFr'], pairs: [['lockN', 'lockF']] });
  const alpha = clamp(a.alpha ?? 1, 0, 1);
  const flash = clamp((a.flash ?? 0) * 6, 0, 0.85);
  const B = {};
  for (const n of Object.keys(PIVOT)) B[n] = boneM(a, n);
  // (her face through the face kit: blinks every few seconds, and lids that close before a shut-eyed face swaps in)
  const FS = faceSwitch(st, faceOf(a, m), dt, SG_FACE_TABLE, { blink: (m?.hp ?? 1) > 0 ? blinker(st, a) : 0 });
  const face = FS.name;
  // (her speed over the ground, forward +: the rig's space doesn't move as she walks, the world does)
  // (forward is the way her drawing faces, a.turnSx: mid-turn she's still drawn facing the old way)
  // (forward is the way her drawing faces, a.turnSx: mid-turn she's still drawn facing the old way)
  const M = feel(st, dt, { headAng: angOf(B.head), headY: B.head[5] / S3, chestY: B.chest[5] / S3, x: m?.x ?? 0, facing: a.turnSx ?? m?.dir ?? 1, scale: 3 });
  M.fwd += swing;
  const fwdS = M.fwd;

  // (the springs, through the sway kit: how her body moves drives her hat, hair, cords and collar)
  const hatR = hang(st, 'hatR', M, dt, { turn: -0.05, walk: -0.0016, range: [-0.24, 0.24], add: Y.hatTilt ?? 0, k: 80, d: 11, lim: 0.6 });
  const hatY = hang(st, 'hatY', M, dt, { bob: 0.012, range: [-2.2, 2.2], add: Y.hatLift ?? 0, k: 150, d: 16, lim: 14 });
  const capQ = hang(st, 'capQ', M, dt, { lift: 0.00012, range: [-0.16, 0.16], k: 160, d: 15, lim: 0.22 });
  const umbR = hang(st, 'umbR', M, dt, { turn: -0.08, walk: -0.003, more: -hatR * 0.8, range: [-0.5, 0.5], add: Y.umbTilt ?? 0, k: 48, d: 7, lim: 0.9 });
  const lockR = {};
  // (each swings out freely, but only a little in over her face: never across her eyes)
  for (const k of ['N', 'F']) lockR[k] = hang(st, `lock${k}`, M, dt, { turn: -0.05, walk: -0.0022, bob: 0.002, range: k === 'N' ? [-0.3, 0.1] : [-0.1, 0.3], k: k === 'N' ? 70 : 62, d: 10, lim: 0.45 });
  const fringeR = hang(st, 'fringeR', M, dt, { turn: -0.03, walk: -0.001, bob: 0.0012, range: [-0.1, 0.1], k: 90, d: 11, lim: 0.1 });
  const cordX = hang(st, 'cordX', M, dt, { turn: -0.9, walk: -0.03, range: [-4, 4], k: 55, d: 8, lim: 5 });
  const cordY = hang(st, 'cordY', M, dt, { bob: 0.02, range: [-2.4, 2.4], k: 70, d: 9, lim: 3 });
  const colQ = hang(st, 'colQ', M, dt, { chest: 0.0016, range: [-0.08, 0.08], k: 150, d: 16, lim: 0.1 });
  // her sleeves: each puff squashes as it swings and settles a beat behind
  const puff = {};
  for (const k of ['N', 'F']) {
    const P = sleevePuff(st, `p${k}`, angOf(B[`arm${k}u`]), angOf(B[`arm${k}f`]), B.chest[5] / S3, dt);
    puff[k] = { up: { about: JD[`sh${k}`], ...P.up }, fore: { about: JD[`el${k}`], ...P.fore } };
  }
  // her sleeves, built in her coat's light as they sit this frame (one cloth, one light)
  const coatG = COAT_GRAD.map((p) => apply(B.chest, p));
  const SLV = {};
  for (const k of ['N', 'F']) {
    SLV[k] = {
      up: upperSleevePainter(k, gradIn(putM(B[`arm${k}u`], puff[k].up), coatG)),
      fore: foreSleevePainter(k, gradIn(putM(B[`arm${k}f`], puff[k].fore), coatG)),
    };
  }
  // her coat's hem
  const H = hemNow(st, B, a, Y, dt, fwdS);
  const backOf = (hem) => hem.map(([x, y], i) => {
    const w = i / (HEM_N - 1);
    return [x, y - (2.4 + Math.max(0, H.flare) * 5 + Math.max(0, Y.hemLift ?? 0) * 0.6) * Math.sin(Math.PI * w) - 0.6];
  });

  const hands = Y.hands ?? {};
  // (each of her parts named as it's drawn, for the smoothness probe (tools/jitter-probe.mjs), so it follows each by
  // name, not by the order they're drawn in: turning round, her far arm comes out in front of her coat)
  const zone = (n) => globalThis.__jit?.z?.(`(sg.${n})`);
  const one = (n, pc, M, xf) => shown(n) && (zone(n), put(ctx, pc, M, 'both', flash, xf));
  const group = (list) => {
    zone(list[0][0]);
    const on = list.filter(([n]) => shown(n));
    if (!noLines()) for (const [, pc, M, xf] of on) put(ctx, pc, M, 'line', flash, xf);
    for (const [, pc, M, xf] of on) put(ctx, pc, M, 'fill', flash, xf);
  };
  const handOf = (k) => hands[k] ?? (k === (Y.coneHand ?? 'N') && Y.cone !== false ? 'grip' : 'rest');
  const arm = (k) => {
    zone(`arm${k}`);
    const list = [[`arm${k}`, SLV[k].up, B[`arm${k}u`], puff[k].up], [`arm${k}`, SLV[k].fore, B[`arm${k}f`], puff[k].fore], [`arm${k}`, handPiece(k, handOf(k)), B[`hand${k}`]]];
    // (her far arm is behind her coat, unless she's turned round to face us: then it comes out in front, the near
    // arm's mirror, with no line along its shoulder's seam either)
    if ((k === 'F' && !farFront) || !shown(`arm${k}`)) return group(list);
    // her near sleeve and her coat are one cloth at the shoulder (the Lamia queen's rule): no outline along the seam,
    // only round her outside and below the armpit, so the arm still reads against her front
    if (!noLines()) {
      ctx.save();
      const z = new Path2D();
      z.rect(-1e4, -1e4, 2e4, 2e4);
      (k === 'N' ? SEAM_ZONE : SEAM_ZONE_F).map((p) => apply(B.chest, p)).forEach(([px, py], i) => (i ? z.lineTo(px, py) : z.moveTo(px, py)));
      z.closePath();
      ctx.clip(z, 'evenodd');
      put(ctx, list[0][1], list[0][2], 'line', flash, list[0][3]);
      ctx.restore();
      for (const [, pc, M, xf] of list.slice(1)) put(ctx, pc, M, 'line', flash, xf);
    }
    for (const [, pc, M, xf] of list) put(ctx, pc, M, 'fill', flash, xf);
  };
  const leg = (k) => group([[`leg${k}`, thighPiece(k), B[`thigh${k}`]], [`leg${k}`, shinPiece(k), B[`shin${k}`]], [`leg${k}`, footPiece(k), B[`foot${k}`]]]);
  // her cone, in her fist, standing up out of it (its tip in her grip); the ice on top on its own spring
  const coneAt = () => {
    const k = Y.coneHand ?? 'N';
    const M = B[`hand${k}`];
    const g = apply(M, [JD[`wr${k}`][0], JD[`wr${k}`][1] + 3.6]);
    const ang = angOf(M) + (Math.PI / 2) * (k === 'N' ? 1 : -1) + (Y.coneRot ?? 0);
    // (turning round to face us, hugged up in front of her, it stands straight up, whatever her wrist does)
    const up = ((((CONE_UP - ang) % TAU) + TAU * 1.5) % TAU) - TAU / 2;
    const w = fc;
    // (mid-swing, her forearm upright, it leans out from her sleeve so it never hides behind it)
    return { k, p: g, ang: ang + up * w * w * (3 - 2 * w) + 0.6 * Math.sin(Math.PI * fc) };
  };
  const cone = () => {
    if (Y.cone === false || !shown('cone')) return;
    zone('cone');
    const { p, ang } = coneAt();
    const av = velOf(st, 'coneA', ang, dt);
    const iceR = spring(st, 'iceR', clamp(-av * 0.04, -0.3, 0.3), dt, 120, 12, 0.35);
    const iceQ = spring(st, 'iceQ', clamp(av * av * 0.002, 0, 0.12), dt, 140, 14, 0.15);
    const M = frameAt(p, ang);
    put(ctx, conePiece(), M, 'both', flash);
    if (Y.ice !== false && shown('ice')) put(ctx, icePiece(Y.bite ?? 0), M, 'both', flash, { dx: CONE_TOP[0], dy: CONE_TOP[1] + 0.6, about: [0, 0], rot: iceR, sx: 1 + iceQ * 0.4, sy: 1 - iceQ });
  };
  ctx.save();
  ctx.globalAlpha = alpha;
  // her whole body squashed or stretched about her feet
  const sq = clamp(Y.sq ?? 0, -0.3, 0.3);
  if (Math.abs(sq) > 0.002) {
    const gx = B.torso[4];
    ctx.translate(gx, 0);
    ctx.scale(1 + sq * 0.6, 1 - sq);
    ctx.translate(-gx, 0);
  }
  // (where her parts join, for the part check: in canvas pixels, squash and all)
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
    // (her near shoulder's seam: from the coat's shoulder by the collar, over the sleeve's top, down its inner edge to
    // the armpit; along it sleeve and coat must be one cloth, no line: the Lamia queen's shoulder rule)
    const sA = SHOULDER_SEAM;
    mark('cornerN', 'chest', sA.corner);
    mark('topN', 'armNu', sA.top);
    mark('pitN', 'armNu', sA.pit);
    for (const [n, p] of Object.entries(SHOULDER_SEAM_F)) mark(`${n}F`, 'chest', p);
    // (across each sleeve at the elbow, where its upper and fore pieces meet)
    for (const k of ['N', 'F']) {
      const el = JD[`el${k}`];
      mark(`elA${k}`, `arm${k}f`, [el[0] - 5.2, el[1]]);
      mark(`elB${k}`, `arm${k}f`, [el[0] + 5.2, el[1]]);
    }
    // (her coat's waist seam, where its top on her chest meets its skirt: one garment across it)
    mark('waistF', 'chest', COAT_SEAM[0]);
    mark('waistN', 'chest', COAT_SEAM[1]);
  }
  // (her head sits up over her spine on a short neck, the chin clear of her collar: never pushed forward and sunk
  // into her shoulders, a hunch; HEAD_LIFT moves the whole head, face, hair and hat, on its bone)
  const Hd = [B.head[0], B.head[1], B.head[2], B.head[3], B.head[4] + B.head[0] * HEAD_LIFT[0] + B.head[2] * HEAD_LIFT[1], B.head[5] + B.head[1] * HEAD_LIFT[0] + B.head[3] * HEAD_LIFT[1]];
  // (her head's own frame: its face units, the face's middle at HC)
  const HdF = [Hd[0], Hd[1], Hd[2], Hd[3], Hd[4] + Hd[0] * HC[0] + Hd[2] * HC[1], Hd[5] + Hd[1] * HC[0] + Hd[3] * HC[1]];
  const coneHand = Y.coneHand ?? 'N';
  // (facing us, her far arm comes round in front of her coat: swapped while it's swung out clear of her side)
  const farFront = f > 0.5;
  // 1. behind her: her bob's back, her far arm
  one('hairBack', backPiece(), HdF);
  // (a cone in her hand goes under the whole arm: the fist closes over its tip, the arm stays one shape)
  if (coneHand === 'F') cone();
  if (!farFront) arm('F');
  // 2. inside her coat's hem (its lining), her legs, then the coat over them: skirt and top one garment
  const hemPts = H.hem;
  zone('coat');
  if (shown('lining')) put(ctx, { live: skirtLining(hemPts, backOf(hemPts)) }, DESIGN, 'both', flash);
  leg('F');
  leg('N');
  one('neck', neckPiece(), B.neckB);
  // (her coat's front edge: three-quarters at FRONT_X, slid to her middle as she comes round to face us)
  const fx = FRONT_X * (1 - f);
  const SK = skirtPainter(H.waist, hemPts, 0, { fw: (fx + 18.6) / (20.9 + 18.6), sides: COAT_SIDES.map((side) => side.map((p) => des(apply(B.chest, p)))), grad: COAT_GRAD.map((p) => des(apply(B.chest, p))), front: [[fx, -46], [fx, -41.2]].map((p) => des(apply(B.chest, p))) });
  // (one group, its outlines first, then its fills; between them her far sleeve's root, fill only, over the coat's
  // outline along her far shoulder's seam: the Lamia queen's far shoulder, whose sleeve and kimono share one group, so
  // the sleeve's fill covers the kimono's line. Only where the sleeve is: elsewhere the coat keeps its edge)
  const coatList = [['coat', { live: SK.P, path: SK.path }, DESIGN], ['coat', coatTopPiece(), B.chest]].filter(([n]) => shown(n));
  zone('coat');
  if (!noLines()) for (const [, pc, M] of coatList) put(ctx, pc, M, 'line', flash);
  if (coatList.length && shown('armF') && !farFront) {
    ctx.save();
    const z = new Path2D();
    SEAM_ZONE_F.map((p) => apply(B.chest, p)).forEach(([px, py], i) => (i ? z.lineTo(px, py) : z.moveTo(px, py)));
    z.closePath();
    ctx.clip(z);
    put(ctx, SLV.F.up, B.armFu, 'fill', flash, puff.F.up);
    ctx.restore();
  }
  zone('coat');
  for (const [, pc, M] of coatList) put(ctx, pc, M, 'fill', flash);
  // (its front edge over it: fill only, its inks are drawn in it, as when it was part of the top)
  if (shown('coat')) put(ctx, { live: coatFront(fx) }, B.chest, 'fill', flash);
  if (farFront) arm('F');
  // (her collar's longer on her near side, turned three-quarters: facing us, it's centred)
  one('collar', collarPiece(), B.chest, { dx: -COLLAR_OFF * f, about: [2, -59], sx: 1 + colQ * 0.5, sy: 1 - colQ });
  // her kasa's cord, under her face and hair: only its loop under her chin shows, swinging
  if (shown('cord') && Y.cord !== false) {
    ctx.save();
    ctx.transform(...Hd);
    const sag = [5 + cordX, -60.2 + cordY];
    const turn = (p) => {
      const c = Math.cos(hatR);
      const s = Math.sin(hatR);
      const dx = p[0] - HAT.c[0];
      const dy = p[1] - HAT.c[1];
      return [HAT.c[0] + dx * c - dy * s, HAT.c[1] + dx * s + dy * c + hatY];
    };
    const L = turn([-9, -90]);
    const Rr = turn([19.4, -89.6]);
    ctx.lineCap = 'round';
    for (const [col, w] of [[C.cordD, 1.5], [C.cord, 0.95]]) {
      if (noLines() && col === C.cordD) continue;
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(...L);
      ctx.quadraticCurveTo(L[0] - 2 + cordX * 0.4, sag[1] + 2, sag[0], sag[1]);
      ctx.quadraticCurveTo(Rr[0] + 1 + cordX * 0.4, sag[1] + 1, ...Rr);
      ctx.stroke();
    }
    ctx.restore();
  }
  // 3. her head: her face in its look, the locks framing her cheeks, her fringe
  one('head', skinPiece(), HdF);
  one('face', facePiece(face, FS.lid, FS.grow), HdF, { dx: -FACE_OFF * f });
  one('lockF', lockPiece('F'), HdF, { about: LOCK_ROOT.F, rot: lockR.F });
  one('lockN', lockPiece('N'), HdF, { about: LOCK_ROOT.N, rot: lockR.N });
  one('bangs', fringePiece(), HdF, { about: FRINGE_ROOT, rot: fringeR });
  one('face', browPiece(face), HdF, { dx: -FACE_OFF * f });
  // 4. her kasa, its snow, its umbrella
  if (Y.hat !== false) {
    one('hat', hatPiece(), Hd, { dy: hatY, about: HAT.c, rot: hatR });
    // (the snow and umbrella ride the hat: drawn in its frame, then each its own squash or swing)
    ctx.save();
    ctx.transform(...Hd);
    ctx.translate(0, hatY);
    ctx.translate(...HAT.c);
    ctx.rotate(hatR);
    ctx.translate(-HAT.c[0], -HAT.c[1]);
    zone('hat');
    if (shown('hat')) put(ctx, snowCapPiece(), [1, 0, 0, 1, 0, 0], 'both', flash, { about: SNOW_FOOT, sx: 1 + capQ * 0.7, sy: 1 - capQ });
    if (Y.umbrella !== false && shown('umbrella')) put(ctx, umbrellaPiece(Y.umbOpen ?? 1), [1, 0, 0, 1, HAT_TIP[0], HAT_TIP[1] - capQ * 6], 'both', flash, { about: [0, 0], rot: umbR + 0.18 - UMB_UP * f });
    ctx.restore();
  }
  // 5. her near arm, her cone held up in front (the fist over the cone's tip)
  if (coneHand === 'N') cone();
  arm('N');
  ctx.restore();
  if (shown('fx')) {
    zone('fx');
    const c = Y.cone !== false ? coneAt() : null;
    snowFx(ctx, a, m, B, { apply, S3, des, mouth: apply(Hd, MOUTH_AT), head: apply(Hd, HC), crown: apply(Hd, [5, -112]), hat: apply(Hd, HAT.c), handN: apply(B.handN, [JD.wrN[0], JD.wrN[1] + 4]), handF: apply(B.handF, [JD.wrF[0], JD.wrF[1] + 4]), cone: c ? apply(frameAt(c.p, c.ang), CONE_TOP) : null, hem: hemPts.map((p) => [p[0] * S3, p[1] * S3]), sq });
  }
}

// (her features sit this far toward her near side, turned three-quarters; facing us they're centred on her face)
const FACE_OFF = 1.1;
const COLLAR_OFF = 2.6;
// (her cone standing straight up, its angle in its hand's frame)
const CONE_UP = -0.08;
const TAU = Math.PI * 2;
// (her umbrella's lean, its own and its stick's: facing us it stands straight up)
const UMB_UP = 0.18 + Math.atan2(3.6, 16);
const R = snowRig((ctx, a) => paintSnowGirl(ctx, a), { moves: MOVES, act: snowAct, solo: true });
// (the rig reads the monster through `a.m`)
const drawRig = R.rig.draw;
R.rig.draw = (ctx, m, a) => drawRig(ctx, m, Object.assign(a, { m }));
// Her part checks (tools/partcheck.html): each arm and leg one shape, the coat one shape; the far arm, her legs
// and her neck under the coat and collar; her bob's back under her face.
const CHECKS = {
  under: [['armF', ['coat']], ['legF', ['coat']], ['legN', ['coat']], ['hairBack', ['head']], ['neck', ['collar', 'head']]],
  oneOf: [['armN'], ['armF'], ['legN'], ['legF'], ['coat']],
  visible: [['umbrella', 0.8, 'calm'], ['face', 0.9, 'calm']],
  poses: [
    { pose: { shN: -150, elN: 20, shF: 150, elF: -20 } },
    { pose: { shN: -90, elN: 10, shF: 90, elF: -10 } },
    { pose: { shN: -60, elN: -80, shF: 50, elF: -70 } },
  ],
  joins: [
    // (no line where her sleeve meets her coat at the shoulder: one cloth, as the Lamia queen's kimono)
    ['shoulder N', ['armN', 'coat'], [['cornerN', 'topN', 'pitN']], 3, { seamless: true }],
    // (and her far one: the coat's edge never outlined across her far sleeve's root, the Lamia queen's far shoulder)
    ['shoulder F', ['armF', 'coat'], [['cornerF', 'midF', 'pitF']], 3, { seamless: true }],
    ['elbow N', ['armN'], [['shN', 'elN', 'wrN']], 3],
    ['elbow F', ['armF'], [['shF', 'elF', 'wrF']], 3],
    ['knee N', ['legN'], [['hipN', 'kneeN', 'ankN']], 3],
    ['knee F', ['legF'], [['hipF', 'kneeF', 'ankF']], 3],
  ],
  // (her coat's top and skirt one polished coat: the colour flows on across the waist, her sides run on unbroken)
  garments: [
    ['coat', [['waistF', 'waistN']]],
    // (each sleeve one cloth: its colour runs on across the elbow, where its two pieces meet, and from the coat into
    // it at the shoulder; the armpit and a bent elbow's inside are corners it's meant to have)
    ['armN', [['elAN', 'elBN']], { notch: false }],
    ['armF', [['elAF', 'elBF']], { notch: false }],
    [['armN', 'coat'], [['cornerN', 'pitN']], { notch: false }],
    [['armF', 'coat'], [['cornerF', 'pitF']], { notch: false }],
  ],
  // (her coat and both sleeves one cloth in one light: no seam shows between their pieces as a step of shade)
  cloth: [[['armN', 'armF', 'coat']]],
  // (her coat's lining shows only inside its hem, never poking out beside the fluffy trim)
  within: [['lining', ['coat'], 2]],
};
export const SNOWGIRL_ART = { pad: 14, walk: 8, idle: 8, attack: 5, stride: R.stride, atkMs: [110, 180, 340, 240], draw: R.still, rig: R.rig, noHop: true, ownFall: true, checks: CHECKS };
export const SNOWGIRL_SIZE = { w: 30, h: Math.round(R.H * 1.15), speed: R.speed };
export const SNOWGIRL_POOL = POOL;
