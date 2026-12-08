// The Sauna Lamia on screen (2026-12-08, the clan's third rank: the sauna floor's regular). She moves on her own copy
// of the serpent base's rig (./base.js), with her own moves and acts on top (./moves.js), painted part by part on
// those bones every frame by this painter:
//   - every part of her (./art.js, her head ./head.js) is a piece of the bosses' kit, cached at each level of detail,
//     placed on its bone; her bare shoulders, chest, neck and far arm drawn as one skin, then her towel over them as
//     one garment (wrap, lower half, sash), each outline first, then fills;
//   - her shoulders are skinned between chest and arm, her upper arms built live from her arms every frame;
//   - her tail is built live along the rig's four tail bones, one piece from hips to tip;
//   - her sauna hat sits on her head, or in her hand, or flies, or lands on the floor (the painter calls it her
//     "pail", the clan's word for whatever she carries: a.lamPail), and wobbles on a spring as she moves;
//   - her birch whisk is in her hand (a.lamProp), its leaves fanning as she swings it (a.lamFan);
//   - her long front waves, fin-ears and sash knot swing on little springs a beat behind her.
import { saunaRig } from './base.js';
import { clamp, drawPiece } from '../bossart/kit.js';
import { shown, noLines, PARTVIEW } from '../partview.js';
import { K, JD, ARM_SHIFT, HEAD_AT, HEAD_S, coatPiece, coatBody, wrapPiece, tagPiece, skirtPiece, obiPiece, bowPiece, BOW_KNOT, neckPiece, sleeveItems, capItems, forearmPiece, forearmPath, handPiece, whiskPiece, TAIL, tailItems } from './art.js';
import { headBack, headFace, headHair, crownPiece, lockPiece, LOCK_ROOT, finPiece, FIN_ROOT, hatPiece, HAT_GRIP, tongue } from './head.js';
import { MOVES, POOL, saunaAct, saunaFx } from './moves.js';
import { glide, turnPhi } from '../lamiakit/glide.js';

// each bone's joint (design units)
const PIVOT = { torso: JD.hip, waistB: JD.navel, chest: JD.ribs, neckB: JD.stern, head: JD.neck, armFu: JD.shF, armFf: JD.elF, handF: JD.wrF, armNu: JD.shN, armNf: JD.elN, handN: JD.wrN, lower: JD.serp0, tailA: JD.serp0, tailB: JD.serp1, tailC: JD.serp2 };
const S3 = K / 3;
// her glide's bends (design units; the clan's glide, ../lamiakit/glide.js, says what each is): she can hardly be
// bothered to bend at all, a lazy creep, a slow ripple rolling down her belly instead
const GLIDE = { amp: 6, len: 150, view: 0.32, near: 0.006, from: -22, grow: 70, floor: 14, rip: 0.07, ripLen: 40, turn: 0.6 };
// (a bone's matrix, as design units at rest to the rig's space now)
const boneM = (a, bone) => {
  const M = a.blMat(bone);
  const [px, py] = PIVOT[bone];
  return [M[0] * S3, M[1] * S3, M[2] * S3, M[3] * S3, M[4] - (M[0] * px + M[2] * py) * S3, M[5] - (M[1] * px + M[3] * py) * S3];
};
const apply = (M, [x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
const angOf = (M) => Math.atan2(M[1], M[0]);
// (where the near sleeve's outline is left off besides its shoulder cap: the bit of coat by the collar it starts from;
// below the armpit its inner edge keeps its line, so the arm reads apart from her body)
let COLLAR = null;
let BODY = null;
const collarCut = () => {
  const p = new Path2D();
  p.rect(9.4, -191, 5.4, 19);
  return p;
};
// (`cut`: a list of [path, its frame]: the outline is left off inside those shapes)
const clipOut = (ctx, cut) => {
  for (const [path, frame] of cut) {
    const p = new Path2D();
    p.rect(-1e4, -1e4, 2e4, 2e4);
    p.addPath(path, new DOMMatrix(frame));
    ctx.clip(p, 'evenodd');
  }
};
// draws `pc` (outline, fill or both) in the frame `M`, turned `rot` about `about` first
function put(ctx, pc, M, mode, flash, rot = 0, about = null, cut = null) {
  ctx.save();
  if (cut && mode !== 'fill') {
    ctx.save();
    clipOut(ctx, cut);
    put(ctx, pc, M, 'line', flash, rot, about);
    ctx.restore();
    if (mode === 'line') return ctx.restore();
    mode = 'fill';
  }
  ctx.transform(...M);
  if (rot && about) {
    ctx.translate(about[0], about[1]);
    ctx.rotate(rot);
    ctx.translate(-about[0], -about[1]);
  }
  if (mode !== 'fill' && !noLines()) drawPiece(ctx, pc, 'line');
  if (mode !== 'line') drawPiece(ctx, pc, 'fill', flash);
  ctx.restore();
}
// (the head's own frame: face units on the head bone)
const headFrame = (M) => {
  const [hx, hy] = HEAD_AT;
  return [M[0] * HEAD_S, M[1] * HEAD_S, M[2] * HEAD_S, M[3] * HEAD_S, M[4] + M[0] * hx + M[2] * hy, M[5] + M[1] * hx + M[3] * hy];
};
// (a frame at point c turned `ang`, in design units)
const frameAt = (c, ang) => [Math.cos(ang) * S3, Math.sin(ang) * S3, -Math.sin(ang) * S3, Math.cos(ang) * S3, c[0], c[1]];

// Her face this moment: beaten, hurt, an act's or a move's face (a.lamFace), else her lazy smug look with a slow
// blink now and then (the lids come halfway, then shut, then back).
function faceOf(a, m) {
  if ((m?.hp ?? 1) <= 0 || a.face === 'dead') return 'beaten';
  if (a.face === 'hurt' || (a.hurtAgo ?? 9) < 0.45) return 'hurt';
  if (a.lamFace) return a.lamFace;
  const q = (a.t + ((m?.uid ?? 0) % 7) * 0.83) % 5.2;
  return q < 0.05 ? 'lid2' : q < 0.17 ? 'blink' : q < 0.22 ? 'lid2' : 'idle';
}

// The little springs: each part's swing a beat behind what carries it (radians), kept per monster.
function spring(st, key, target, dt, k = 90, d = 9) {
  const s = (st[key] ??= { v: 0, x: 0 });
  if (!(dt > 0)) return s.x;
  const n = Math.min(4, Math.ceil(dt / 0.016));
  const h = Math.min(dt, 0.1) / n;
  for (let i = 0; i < n; i++) {
    s.v += ((target - s.x) * k - s.v * d) * h;
    s.x += s.v * h;
  }
  s.x = clamp(s.x, -0.9, 0.9);
  return s.x;
}
const velOf = (st, key, v, dt) => {
  const o = st[key];
  st[key] = v;
  return o == null || !(dt > 0) ? 0 : (v - o) / dt;
};

function paintLamia(ctx, a) {
  if (!a.blMat) return;
  const m = a.m;
  const st = (a.mo.lam ??= {});
  const dt = Math.max(0, Math.min(0.05, a.now - (st.last ?? a.now)));
  st.last = a.now;
  const alpha = clamp(a.alpha ?? 1, 0, 1);
  const flash = clamp((a.flash ?? 0) * 6, 0, 0.85);
  const B = {};
  for (const n of Object.keys(PIVOT)) B[n] = boneM(a, n);
  const face = faceOf(a, m);

  // (the springs: the head's turn drives the locks, fins and headband ends; the waist's sway the bow)
  const hV = velOf(st, 'hA', angOf(B.head), dt);
  const wV = velOf(st, 'wx', B.waistB[4], dt);
  // (her long damp waves: heavy, slow to swing, slow to settle; a.lamLock from her acts, wringing or flicking them)
  const lock = spring(st, 'lock', clamp(-hV * 0.06 - wV * 0.01, -0.5, 0.5) + (a.lamLock ?? 0), dt, 40, 5);
  const fin = spring(st, 'fin', clamp(-hV * 0.04, -0.4, 0.4) + (a.lamFin ?? 0), dt, 160, 12);
  // (her hat wobbles on her head with every jolt of it, a.lamHatTip tips it from her acts)
  const hY = velOf(st, 'hY', B.head[5], dt);
  const hatW = spring(st, 'hatW', clamp(-hV * 0.03 + hY * 0.002, -0.35, 0.35) + (a.lamHatTip ?? 0), dt, 140, 7);
  const bow = spring(st, 'bow', clamp(-wV * 0.025, -0.5, 0.5) + Math.sin(a.t * 1.3) * 0.03 + (a.lamBow ?? 0), dt, 60, 6);

  // her tail, along its bones (the top of it rides with her hips, so it never parts from them)
  const tp = [];
  const tw = [];
  for (const [x, y, w, bone] of TAIL) {
    let p = apply(B[bone], [x, y]);
    if (bone === 'lower') {
      const u = clamp((-y - 50) / 70, 0, 1);
      const q = apply(B.torso, [x, y]);
      const k = u * u * (3 - 2 * u);
      p = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    }
    // (the floor: her tail lies on it and is pressed flat along it, never through it; eased in, so there's no kink)
    let py = p[1] / S3;
    if (bone !== 'lower') {
      const lim = -w / 2 + 1.2;
      const d = py - (lim - 3);
      if (d > 0) py = lim - 3 * Math.exp(-d / 3);
    }
    tp.push([p[0] / S3, py]);
    tw.push(w);
  }
  // her glide: her tail's bends stay put on the floor while she slides through them (../lamiakit/glide.js)
  // (turning round, her tail swings round behind her to her new back over GLIDE.turn seconds, instead of jumping)
  const facing = ((m?.heading ?? m?.dir) ?? 1) < 0 ? -1 : 1;
  const phi = turnPhi(st, facing, dt, GLIDE.turn);
  glide(tp, tw, TAIL, (m?.x ?? 0) / S3, facing, GLIDE, phi);
  const tail = tailItems(tp, tw, Math.cos(phi));

  // her hat: on her head, in one hand, flying free or on the floor (a.lamPail from her acts and moves); handed from
  // one place to the next smoothly (`from`, `k`: 0 still there, 1 arrived). Its frame is in face units.
  const pl = a.lamPail ?? { on: 'head' };
  const grip = (k) => apply(B[`hand${k}`], [JD[`wr${k}`][0] + (k === 'N' ? -1.4 : 1.4), JD[`wr${k}`][1] + 4.6]);
  const HS = HEAD_S * S3;
  const pailAt = (on) => {
    let ang = pl.ang ?? 0;
    if (on === 'head') {
      // (on her crown, turned with her head, wobbling; `lift` raises it off her head, face units)
      const ha = angOf(B.head) + hatW + ang;
      const c = apply(B.head, HEAD_AT);
      const up = pl.lift ?? 0;
      return [[c[0] + Math.sin(ha) * up * HS, c[1] - Math.cos(ha) * up * HS], ha];
    }
    if (on === 'N' || on === 'F') {
      const h = grip(on);
      const hx = B[`hand${on}`][4];
      ang += angOf(B[`hand${on}`]) * (pl.turn ?? 0) + spring(st, 'pailSw', clamp(-velOf(st, 'pailHx', hx, dt) * 0.012, -0.5, 0.5), dt, 50, 5);
      const g = HAT_GRIP;
      return [[h[0] - (Math.cos(ang) * g[0] - Math.sin(ang) * g[1]) * HS, h[1] - (Math.sin(ang) * g[0] + Math.cos(ang) * g[1]) * HS], ang];
    }
    if (on === 'free') return [pl.c ?? [0, -60], ang];
    // on the floor at x in her rig's space, brim down
    return [[pl.x ?? -14, 13 * HS], ang];
  };
  let pailM = null;
  let pailOn = pl.on;
  if (pl.on && pl.on !== 'none') {
    let [c, ang] = pailAt(pl.on);
    if (pl.from && pl.from !== pl.on && (pl.k ?? 1) < 1) {
      const k = clamp(pl.k ?? 1, 0, 1);
      const [c0, a0] = pailAt(pl.from);
      const da = Math.atan2(Math.sin(ang - a0), Math.cos(ang - a0));
      // (on its way it rises a little in an arc, as if lifted across)
      const arc = Math.sin(Math.PI * k) * (pl.arc ?? 4) * S3;
      c = [c0[0] + (c[0] - c0[0]) * k, c0[1] + (c[1] - c0[1]) * k - arc];
      ang = a0 + da * k;
      // (it changes layer where it can't be seen to: as it touches the floor, or as it leaves it; between two holds,
      // halfway)
      const sw = pl.on === 'floor' || pl.on === 'head' ? 0.97 : pl.from === 'floor' || pl.from === 'head' ? 0.03 : 0.5;
      if (k < sw) pailOn = pl.from;
    }
    pailM = frameAt(c, ang).map((v, i) => (i < 4 ? v * HEAD_S : v));
  }
  const pailNow = () => hatPiece();
  const handProp = (k) => {
    const pr = a.lamProp?.[k];
    if (!pr) return null;
    const pc = pr === 'whisk' ? whiskPiece(a.lamFan ?? 0) : null;
    if (!pc) return null;
    // (turned with her hand, or, as `lamPropAbs` takes over, held at its own angle in her rig's space: a towel held
    // out level whatever her wrist is doing)
    const ab = clamp(a.lamPropAbs?.[k] ?? 0, 0, 1);
    const rel = angOf(B[`hand${k}`]) + (a.lamPropAng?.[k] ?? 0);
    const ang = rel + Math.atan2(Math.sin((a.lamPropAng?.[k] ?? 0) - rel), Math.cos((a.lamPropAng?.[k] ?? 0) - rel)) * ab;
    return [pc, frameAt(grip(k), ang), pr];
  };
  const hands = a.lamHands ?? {};
  const H = headFrame(B.head);

  // her sleeves, built live from where her shoulders, elbows and wrists are now (their mouths follow her hands)
  const dOf = (bone, j) => {
    const p = apply(B[bone], JD[j]);
    return [p[0] / S3, p[1] / S3];
  };
  // her shoulders, skinned (2026-12-08, the player: "can't the whole arm be rigged to the shoulder/torso/body so it
  // never disconnects"): each point of the coat's shoulder follows both her chest and her upper arm, by its weight
  // (0 = chest only), so the shoulder stretches with the arm; the shoulder cap and the sleeve share these points
  const skin = (k, [x, y], w) => {
    const s = k === 'N' ? 1 : -1;
    const c = apply(B.chest, [s * x, y]);
    const u = apply(B[`arm${k}u`], [s * x, y]);
    return [(c[0] + (u[0] - c[0]) * w) / S3, (c[1] + (u[1] - c[1]) * w) / S3];
  };
  const CAP = [[12, -188.2, 0], [18, -184.8, 0.3], [21, -180.6, 0.65], [21.8, -170, 0.45], [21.6, -158, 0.1], [15.4, -156, 0], [12, -172, 0]];
  const chestNow = () => new DOMMatrix(B.chest.map((v) => v / S3));
  const CP = {};
  const yoke = (k) => {
    const pts = CAP.map(([x, y, w]) => skin(k, [x, y], w));
    CP[k] = capItems(pts, chestNow());
    // (the sleeve's cloth rides with the chest while the arm hangs about her side, so its print runs on from the coat's
    // with no seam; with the arm as it turns away)
    const A = B[`arm${k}u`];
    const C0 = B.chest;
    const turn = Math.abs(Math.atan2(A[1], A[0]) - Math.atan2(C0[1], C0[0]));
    const t = clamp((Math.min(turn, 2 * Math.PI - turn) - 0.1) / 0.6, 0, 1);
    const tt = t * t * (3 - 2 * t);
    return { armM: new DOMMatrix(A.map((v, i) => (C0[i] + (v - C0[i]) * tt) / S3)), lead: skin(k, [10.9, -188.1], 0), collar: pts[0], collarIn: skin(k, [17.4, -185.4], 0.25), under: skin(k, [19.4, -163], 0.12), inner: skin(k, [13.4, -176], 0.05) };
  };
  const SL = {};
  for (const k of ['N', 'F']) SL[k] = sleeveItems(dOf(`arm${k}u`, `sh${k}`), dOf(`arm${k}f`, `el${k}`), dOf(`hand${k}`, `wr${k}`), k === 'N', yoke(k));
  const sleeve = (k) => ({ live: SL[k] });
  const cap = (k) => ({ live: CP[k] });
  // (where her parts join, for the part check's joins test: in canvas pixels)
  if (PARTVIEW.points) {
    const T = ctx.getTransform();
    const mark = (n, bone, p) => {
      const q = T.transformPoint(new DOMPoint(...apply(B[bone], p)));
      PARTVIEW.points[n] = [q.x, q.y];
    };
    for (const k of ['N', 'F']) {
      const s = k === 'N' ? 1 : -1;
      mark(`sh${k}`, `arm${k}u`, JD[`sh${k}`]);
      mark(`el${k}`, `arm${k}f`, JD[`el${k}`]);
      mark(`wr${k}`, `hand${k}`, JD[`wr${k}`]);
      mark(`hand${k}`, `hand${k}`, [JD[`wr${k}`][0], JD[`wr${k}`][1] + 4]);
      // (a point on the upper arm, and the coat's side below it: the underarm must fill between)
      mark(`arm${k}`, `arm${k}u`, [JD[`sh${k}`][0] + (JD[`el${k}`][0] - JD[`sh${k}`][0]) * 0.4, JD[`sh${k}`][1] + (JD[`el${k}`][1] - JD[`sh${k}`][1]) * 0.4]);
      // (the shoulder's shared points, skinned like the shoulder cap's: a little inside its corner, and under the arm
      // where the sleeve's underside meets the coat)
      const px = (p) => {
        const q = T.transformPoint(new DOMPoint(p[0] * S3, p[1] * S3));
        return [q.x, q.y];
      };
      PARTVIEW.points[`side${k}`] = px(skin(k, [19.4, -163], 0.3));
      PARTVIEW.points[`corner${k}`] = px(skin(k, [18.4, -182.6], 0.45));
    }
    mark('stern', 'chest', [0, -186]);
    mark('chin', 'head', [0, -206]);
  }
  // (a live painter in design units: outline, fill or both; `cut` as put's)
  const live = (P, mode, cut = null) => {
    if (cut && mode !== 'fill') {
      ctx.save();
      clipOut(ctx, cut);
      live(P, 'line');
      ctx.restore();
      if (mode === 'line') return;
      mode = 'fill';
    }
    ctx.save();
    ctx.transform(S3, 0, 0, S3, 0, 0);
    if (mode !== 'fill' && !noLines()) P.paint(ctx, 1, 'line');
    if (mode !== 'line') {
      P.paint(ctx, 1, 'fill');
      if (flash > 0.01) {
        ctx.save();
        ctx.globalAlpha *= flash;
        ctx.globalCompositeOperation = 'lighter';
        P.paint(ctx, 1, 'fill');
        ctx.restore();
      }
    }
    ctx.restore();
  };
  // (`fn`: a step of its own inside a group, run in the fill pass)
  const draw = (pc, M, mode, rot, about, cut) => (pc.fn ? mode !== 'line' && pc.fn() : pc.live ? live(pc.live, mode, cut) : put(ctx, pc, M, mode, flash, rot, about, cut));
  // (a group of parts that make one shape: every outline first, then every fill, so no line shows where they meet)
  // (an entry's 6th item: its outline's cut, as put's)
  const group = (list) => {
    const on = list.filter(([n]) => shown(n));
    for (const [, pc, M, rot, about, cut] of on) draw(pc, M, 'line', rot, about, cut);
    for (const [, pc, M, rot, about] of on) draw(pc, M, 'fill', rot, about);
  };
  const one = (n, pc, M, rot, about, cut) => shown(n) && draw(pc, M, 'both', rot, about, cut);
  // (an arm's forearm and hand as one shape, anything held in that hand under its fingers)
  const arm = (k) => {
    const pr = handProp(k);
    if (pr) one(`prop${k}`, pr[0], pr[1]);
    group([[`arm${k}`, forearmPiece(k), B[`arm${k}f`]], [`arm${k}`, handPiece(k, hands[k] ?? 'rest'), B[`hand${k}`]]]);
  };
  ctx.save();
  ctx.globalAlpha = alpha;
  // 1. behind her: her long back hair
  one('back', headBack(), H);
  // 2. her far arm: forearm and hand, anything in it
  arm('F');
  // 3. her tail; her hat if it's on the floor
  if (shown('tail')) {
    ctx.save();
    ctx.transform(S3, 0, 0, S3, 0, 0);
    if (!noLines()) tail.paint(ctx, 1, 'line');
    tail.paint(ctx, 1, 'fill');
    if (flash > 0.01) {
      ctx.globalAlpha = alpha * flash;
      ctx.globalCompositeOperation = 'lighter';
      tail.paint(ctx, 1, 'fill');
    }
    ctx.restore();
  }
  if (pailM && pailOn === 'floor') one('pail', pailNow(), pailM);
  // 4. her skin as one: the far upper arm, her neck, bare shoulders and chest, the shoulder caps
  group([['sleeveF', sleeve('F'), null, 0, null, shown('armF') ? [[forearmPath('F'), B.armFf]] : null], ['neck', neckPiece(), B.neckB], ['coat', coatPiece(), B.chest], ['coat', cap('F')], ['coat', cap('N')]]);
  // 5. her towel over it, one garment: the lower half, the wrap, the sash; her hourglass and the sash's knot on it
  group([['skirt', skirtPiece(), B.torso], ['wrap', wrapPiece(), B.chest], ['obi', obiPiece(), B.waistB]]);
  one('tag', tagPiece(), B.chest);
  one('bow', bowPiece(), B.waistB, bow, BOW_KNOT);
  // 6. her head: fin-ears, face, tongue, hair and her long front waves, the hat on top
  for (const s of [-1, 1]) one('fins', finPiece(s), H, -fin * s, FIN_ROOT[s]);
  one('face', headFace(face), H);
  if ((a.lamTongue ?? 0) > 0.02 && shown('face') && m?.hp > 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.transform(...H);
    tongue(ctx, a.lamTongue, a.lamTongueP ?? a.t * 34, a.lamTongueDir ?? 0.35);
    ctx.restore();
  }
  group([...[-1, 1].map((s) => ['locks', lockPiece(s), H, lock * (s > 0 ? 1 : 0.8), LOCK_ROOT[s]]), ['hair', crownPiece(), H], ['hair', headHair(), H]]);
  if (pailM && pailOn === 'head') one('pail', pailNow(), pailM);
  // 7. her hat held or flying, in front; her near arm over it, its upper arm
  if (pailM && (pailOn === 'N' || pailOn === 'F' || pailOn === 'free')) one('pail', pailNow(), pailM);
  arm('N');
  // (its outline left off where it joins her shoulder, and across the forearm at the elbow)
  one('sleeveN', sleeve('N'), null, 0, null, [...(shown('coat') ? [[(COLLAR ??= collarCut()), B.chest], [CP.N.path, [S3, 0, 0, S3, 0, 0]]] : []), ...(shown('armN') ? [[forearmPath('N'), B.armNf]] : [])]);
  // (the near arm's top, shoulder to arm, is always her outline: drawn again outside the arm, where the cut above
  // left it off)
  if (shown('sleeveN') && !noLines()) {
    const S = SL.N;
    ctx.save();
    clipOut(ctx, [[S.body, [S3, 0, 0, S3, 0, 0]], ...(shown('coat') ? [[(BODY ??= coatBody()), B.chest], [CP.N.path, [S3, 0, 0, S3, 0, 0]]] : [])]);
    ctx.transform(S3, 0, 0, S3, 0, 0);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.lineWidth = S.lw * S.lk;
    ctx.strokeStyle = S.out;
    ctx.stroke(S.topEdge);
    ctx.restore();
  }
  ctx.restore();
  if (shown('fx')) {
    const pN = handProp('N') ?? handProp('F');
    saunaFx(ctx, a, m, B, { apply, hatM: pailM, hat: pl, grip, S3, whisk: pN && pN[2] === 'whisk' ? apply(pN[1], [0, -40]) : null, mouth: apply(H, [2.4, 22]), nose: [apply(H, [0.3, 15.6]), apply(H, [0.3, 16.6]), apply(H, [1.3, 15.6])], head: apply(H, [0, -10]), crown: apply(H, [0, -34]), tip: [tp[tp.length - 1][0] * S3, tp[tp.length - 1][1] * S3] });
  }
}

// her own fit of the base's joints: each arm (shoulder, elbow, wrist, hand) moved by ARM_SHIFT, in the base's units
// (measured by the upper arm's length against hers)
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
// (`solo`: her hurt, gloat and fall are all her own acts, never the base's)
const R = saunaRig((ctx, a) => paintLamia(ctx, a), { moves: MOVES, act: saunaAct, fit: fitArms, solo: true });
// (the rig reads the monster through `a.m`)
// (she's drawn at the base's size, about her feet)
export const SIZE = 1;
const drawRig = R.rig.draw;
R.rig.draw = (ctx, m, a) => {
  ctx.save();
  ctx.scale(SIZE, SIZE);
  drawRig(ctx, m, Object.assign(a, { m }));
  ctx.restore();
};
// (`noHop`: none of the monster drawer's little hops: her own rig carries all her motion)
// Her part checks (tools/partcheck.html, render/partview.js): the neck and far arm under her skin, her far arm and
// tail under the towel, the back hair under her face; each forearm and hand one shape, her skin one, her towel one,
// her tail one piece; her hourglass always seen.
const CHECKS = {
  under: [['neck', ['coat', 'wrap', 'skirt']], ['tail', ['skirt', 'wrap', 'obi']], ['armF', ['wrap', 'skirt', 'obi']], ['sleeveF', ['wrap', 'skirt', 'obi']], ['back', ['face', 'hair']], ['fins', ['face']]],
  oneOf: [['armN'], ['armF'], ['sleeveF', 'neck', 'coat'], ['skirt', 'wrap', 'obi'], ['hair', 'locks'], ['tail']],
  visible: [['tag', 0.85, 'calm']],
  poses: [
    { pose: { shN: -150, elN: 20, shF: 150, elF: -20 }, hands: { N: 'open', F: 'open' }, pail: { on: 'head' } },
    { pose: { shN: -90, elN: 10, shF: 90, elF: -10 }, hands: { N: 'point', F: 'rest' }, pail: { on: 'head' } },
    { pose: { shN: -60, elN: 80, shF: 50, elF: -70 }, hands: { N: 'open', F: 'rest' }, pail: { on: 'head' } },
    { pose: { shN: 50, elN: 40, shF: -60, elF: -40 }, hands: { N: 'rest', F: 'grip' }, pail: { on: 'F' } },
    { pose: { shN: -120, elN: 110, shF: 30, elF: -100 }, hands: { N: 'grip', F: 'rest' }, pail: { on: 'head' } },
  ],
  joins: [
    ['shoulder N', ['sleeveN', 'coat'], [['cornerN', 'shN'], ['sideN', 'armN']], 3, { gapsWith: ['armN'], seamless: [0] }],
    ['shoulder F', ['sleeveF', 'coat'], [['cornerF', 'shF'], ['sideF', 'armF']], 3, { gapsWith: ['armF'], seamless: [0] }],
    ['elbow N', ['sleeveN', 'armN'], [['shN', 'elN', 'wrN']], 3],
    ['elbow F', ['sleeveF', 'armF'], [['shF', 'elF', 'wrF']], 3],
    ['wrist N', ['armN'], [['wrN', 'handN']]],
    ['wrist F', ['armF'], [['wrF', 'handF']]],
    ['neck', ['neck', 'coat', 'face'], [['stern', 'chin']], 3, { seamless: false }],
  ],
};
export const SAUNALAMIA_ART = { pad: 12, walk: 8, idle: 8, attack: 5, stride: R.stride, atkMs: [110, 180, 340, 240], draw: R.still, rig: R.rig, noHop: true, ownFall: true, checks: CHECKS };
export const SAUNALAMIA_SIZE = { w: 30, h: Math.round(R.H * 0.95 * SIZE), speed: R.speed };
export const SAUNALAMIA_POOL = POOL;
