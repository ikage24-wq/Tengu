// The Lamia Trainee on screen (2026-12-08, the clan's second rank: the yard's newest hand). She moves on her own copy
// of the serpent base's rig (./base.js), with her own moves and acts on top (./moves.js), painted part by part on
// those bones every frame by this painter, drawn at 0.8 of the base's size (she's the clan's smallest):
//   - every part of her (./art.js, her head ./head.js) is a piece of the bosses' kit, cached at each level of detail,
//     placed on its bone; her coat's skirt, body, obi and neck drawn outlines first, then fills, as one garment;
//   - her shoulders are skinned between chest and arm, her sleeves built live from her arms every frame;
//   - her tail is built live along the rig's four tail bones, one piece from hips to tip;
//   - her towel stack sits between her hands (or on one, or flies, or lands on the floor; the painter calls it her
//     "pail", the clan's word for whatever she carries), and towels she drops lie in a pile (a.lamPile);
//   - her bob's ends, fin-ears, headband ends, bow and her cowlick swing on little springs a beat behind her.
import { traineeRig } from './base.js';
import { clamp, drawPiece } from '../bossart/kit.js';
import { shown, noLines, PARTVIEW } from '../partview.js';
import { K, JD, ARM_SHIFT, HEAD_AT, HEAD_S, coatPiece, coatBody, tagPiece, skirtPiece, obiPiece, bowPiece, BOW_KNOT, neckPiece, sleeveItems, capItems, forearmPiece, forearmPath, handPiece, pailPiece, PAIL_GRIP, floorTowelPiece, rollPiece, openTowelPiece, TAIL, tailItems } from './art.js';
import { headBack, headFace, headHair, lockPiece, LOCK_ROOT, finPiece, FIN_ROOT, bandPiece, bandEnd, KNOT, tongue, cowlickPiece, COW_ROOT } from './head.js';
import { MOVES, POOL, traineeAct, traineeFx } from './moves.js';
import { glide, turnPhi } from '../lamiakit/glide.js';

// each bone's joint (design units)
const PIVOT = { torso: JD.hip, waistB: JD.navel, chest: JD.ribs, neckB: JD.stern, head: JD.neck, armFu: JD.shF, armFf: JD.elF, handF: JD.wrF, armNu: JD.shN, armNf: JD.elN, handN: JD.wrN, lower: JD.serp0, tailA: JD.serp0, tailB: JD.serp1, tailC: JD.serp2 };
const S3 = K / 3;
// her glide's bends (design units; the clan's glide, ../lamiakit/glide.js, says what each is): a nervous new girl's,
// small and quick and never quite even, a little second wiggle running through them
const GLIDE = { amp: 14, len: 80, amp2: 5, len2: 31, view: 0.32, near: 0.006, from: -22, grow: 50, floor: 14, turn: 0.3 };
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
  const lock = spring(st, 'lock', clamp(-hV * 0.05, -0.5, 0.5) + (a.lamLock ?? 0), dt, 70, 8);
  const fin = spring(st, 'fin', clamp(-hV * 0.04, -0.4, 0.4) + (a.lamFin ?? 0), dt, 160, 12);
  const band = spring(st, 'band', clamp(-hV * 0.08 - wV * 0.02, -0.6, 0.6) + Math.sin(a.t * 2.3) * 0.04, dt, 60, 6);
  // (her cowlick: boings with every jolt of her head, flattened when she pats it down, a.lamCow)
  const hY = velOf(st, 'hY', B.head[5], dt);
  const cow = spring(st, 'cow', clamp(-hV * 0.06 + hY * 0.004, -0.7, 0.7) + (a.lamCow ?? 0), dt, 120, 5);
  const bow = spring(st, 'bow', clamp(-wV * 0.025, -0.5, 0.5) + Math.sin(a.t * 1.7) * 0.03 + (a.lamBow ?? 0), dt, 70, 7);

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

  // her pail: between her hands, from one hand, flying free or on the floor (a.lamPail from her acts
  // and moves); handed from one place to the next smoothly (`from`, `k`: 0 still there, 1 arrived)
  const pl = a.lamPail ?? { on: 'hands' };
  const grip = (k) => apply(B[`hand${k}`], [JD[`wr${k}`][0] + (k === 'N' ? -1.4 : 1.4), JD[`wr${k}`][1] + 4.6]);
  const pailAt = (on) => {
    let ang = pl.ang ?? 0;
    if (on === 'hands') {
      const n = grip('N');
      const f = grip('F');
      // (`level`: held level whatever the line between her hands, hugged to her chin)
      ang += Math.atan2(n[1] - f[1], n[0] - f[0]) * (1 - clamp(pl.level ?? 0, 0, 1));
      // (the grips are the rim's sides: the pail's middle hangs below their middle)
      const mid = [(n[0] + f[0]) / 2, (n[1] + f[1]) / 2];
      const gy = PAIL_GRIP[0][1];
      return [[mid[0] + Math.sin(ang) * gy * S3, mid[1] - Math.cos(ang) * gy * S3], ang];
    }
    if (on === 'N' || on === 'F') {
      const h = grip(on);
      const hx = B[`hand${on}`][4];
      ang += spring(st, 'pailSw', clamp(-velOf(st, 'pailHx', hx, dt) * 0.012, -0.5, 0.5), dt, 50, 5);
      const g = PAIL_GRIP[on === 'N' ? 0 : 1];
      return [[h[0] - (Math.cos(ang) * g[0] - Math.sin(ang) * g[1]) * S3, h[1] - (Math.sin(ang) * g[0] + Math.cos(ang) * g[1]) * S3], ang];
    }
    if (on === 'free') return [pl.c ?? [0, -30], ang];
    // on the floor at x in her rig's space
    return [[pl.x ?? -14, -12.6 * S3], ang];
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
      const sw = pl.on === 'floor' ? 0.97 : pl.from === 'floor' ? 0.03 : 0.5;
      if (k < sw) pailOn = pl.from;
    }
    pailM = frameAt(c, ang);
  }
  const pailNow = () => pailPiece(pl.n ?? 4);
  const handProp = (k) => {
    const pr = a.lamProp?.[k];
    if (!pr) return null;
    const pc = pr === 'roll' ? rollPiece() : pr === 'open' ? openTowelPiece(a.lamOpenD ?? 14) : null;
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
    return { armM: new DOMMatrix(A.map((v, i) => (C0[i] + (v - C0[i]) * tt) / S3)), lead: skin(k, [10.9, -188.1], 0), collar: pts[0], collarIn: skin(k, [17.4, -185.4], 0.25), under: skin(k, [20.6, -163], 0.3), inner: skin(k, [13.4, -176], 0.05) };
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
      const q = T.transformPoint(new DOMPoint(SL[k].mouthAt[0] * S3, SL[k].mouthAt[1] * S3));
      PARTVIEW.points[`mouth${k}`] = [q.x, q.y];
      const e = T.transformPoint(new DOMPoint(SL[k].exitAt[0] * S3, SL[k].exitAt[1] * S3));
      PARTVIEW.points[`exit${k}`] = [e.x, e.y];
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
  // (the forearm coming out of its sleeve: the cuff's lip, then the forearm again inside the sleeve's mouth over it,
  // fading into the dark inside)
  const intoSleeve = (k) => {
    const S = SL[k];
    if (!shown(`sleeve${k}`)) return;
    live(S.lip, 'fill');
    if (shown(`arm${k}`)) {
      ctx.save();
      const T0 = ctx.getTransform();
      ctx.transform(S3, 0, 0, S3, 0, 0);
      // (the whole opening, past the sleeve's edge too: the arm drawn there again is the same arm, so no seam shows
      // where the two drawings meet at the cuff)
      ctx.clip(S.mouth);
      ctx.setTransform(T0);
      group([[`arm${k}`, forearmPiece(k), B[`arm${k}f`]]]);
      live(S.inside, 'fill');
      ctx.restore();
    }
  };
  // (an arm's forearm and hand as one shape, anything held in that hand under its fingers)
  const arm = (k) => {
    const pr = handProp(k);
    if (pr) one(`prop${k}`, pr[0], pr[1]);
    group([[`arm${k}`, forearmPiece(k), B[`arm${k}f`]], [`arm${k}`, handPiece(k, hands[k] ?? 'rest'), B[`hand${k}`]]]);
  };
  ctx.save();
  ctx.globalAlpha = alpha;
  // 1. behind her: the bun and back hair, the headband's ends
  one('back', headBack(), H);
  for (const k of [1, 0]) one('bandEnds', bandEnd(k), H, band * (k ? 1 : 0.7), KNOT);
  // 2. her far arm: forearm and hand (its sleeve is part of the coat, below); a pail hanging from that hand
  arm('F');
  // (held in her far hand, her stack is still in front of her: the hand is behind it, under its far edge)
  // 3. her tail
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
  // (towels she dropped lie on the floor in front of her tail: a.lamPile [{ x, ang, i, y }] in her rig's space; the
  // stack set down sits there too)
  for (const tw of a.lamPile ?? []) one('pail', floorTowelPiece(tw.i), frameAt([tw.x, (tw.y ?? -3) * S3], tw.ang ?? 0));
  if (pailM && pailOn === 'floor') one('pail', pailNow(), pailM);
  // 4. her coat as one garment: the far sleeve and the neck first, under it, then skirt, body and obi; her tag and
  // bow on it
  group([['sleeveF', sleeve('F'), null, 0, null, shown('armF') ? [[forearmPath('F'), B.armFf]] : null], ['sleeveF', { fn: () => intoSleeve('F') }], ['neck', neckPiece(), B.neckB], ['skirt', skirtPiece(), B.torso], ['coat', coatPiece(), B.chest], ['coat', cap('F')], ['coat', cap('N')], ['obi', obiPiece(), B.waistB]]);
  one('tag', tagPiece(), B.chest);
  one('bow', bowPiece(), B.waistB, bow, BOW_KNOT);
  // 5. her head: fin-ears, face, hair, locks, headband
  for (const s of [-1, 1]) one('fins', finPiece(s), H, -fin * s, FIN_ROOT[s]);
  one('face', headFace(face), H);
  // (her serpent's tongue, flicking out: a.lamTongue from her acts)
  if ((a.lamTongue ?? 0) > 0.02 && shown('face') && m?.hp > 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.transform(...H);
    tongue(ctx, a.lamTongue, a.lamTongueP ?? a.t * 34, a.lamTongueDir ?? 0.35);
    ctx.restore();
  }
  // (the locks grow out from under the hair: one shape, no line where they meet)
  group([...[-1, 1].map((s) => ['locks', lockPiece(s), H, lock * (s > 0 ? 1 : 0.8), LOCK_ROOT[s]]), ['hair', headHair(), H], ['hair', cowlickPiece(), H, cow, COW_ROOT]]);
  one('band', bandPiece(), H);
  // 6. the pail held in front, then her near arm over it, its sleeve
  if (pailM && (pailOn === 'hands' || pailOn === 'N' || pailOn === 'F' || pailOn === 'free')) one('pail', pailNow(), pailM);
  arm('N');
  // (its outline left off where it lies on the coat: it grows out of the coat at the shoulder)
  one('sleeveN', sleeve('N'), null, 0, null, [...(shown('coat') ? [[(COLLAR ??= collarCut()), B.chest], [CP.N.path, [S3, 0, 0, S3, 0, 0]]] : []), ...(shown('armN') ? [[forearmPath('N'), B.armNf]] : [])]);
  // (the near sleeve's top, collar to arm, is always her outline: drawn again outside the sleeve, where the coat cut
  // above left it off)
  if (shown('sleeveN') && !noLines()) {
    const S = SL.N;
    ctx.save();
    // (only where it is her silhouette: never across the coat or its shoulder, where the sleeve is one with them)
    clipOut(ctx, [[S.body, [S3, 0, 0, S3, 0, 0]], ...(shown('coat') ? [[(BODY ??= coatBody()), B.chest], [CP.N.path, [S3, 0, 0, S3, 0, 0]]] : [])]);
    ctx.transform(S3, 0, 0, S3, 0, 0);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.lineWidth = S.lw * S.lk;
    ctx.strokeStyle = S.out;
    ctx.stroke(S.topEdge);
    ctx.restore();
  }
  intoSleeve('N');
  ctx.restore();
  if (shown('fx')) {
    const pN = handProp('N');
    traineeFx(ctx, a, m, B, { apply, pailM, pail: pl, grip, S3, roll: pN && pN[2] === 'roll' ? apply(pN[1], [0, -40]) : null, mouth: apply(H, [2.4, 21.4]), head: apply(H, [0, -10]), tip: [tp[tp.length - 1][0] * S3, tp[tp.length - 1][1] * S3] });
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
const R = traineeRig((ctx, a) => paintLamia(ctx, a), { moves: MOVES, act: traineeAct, fit: fitArms, solo: true });
// (the rig reads the monster through `a.m`)
// (she's drawn at 0.8 of the base's size, about her feet: the clan's smallest)
export const SIZE = 0.8;
const drawRig = R.rig.draw;
R.rig.draw = (ctx, m, a) => {
  ctx.save();
  ctx.scale(SIZE, SIZE);
  drawRig(ctx, m, Object.assign(a, { m }));
  ctx.restore();
};
// (`noHop`: none of the monster drawer's little hops: her own rig carries all her motion)
// Her part checks (tools/partcheck.html, render/partview.js): the neck under her coat, the far arm and the tail under
// it too, the back hair under her face; each forearm and hand one shape, the coat one garment, the tail one piece;
// her tag always seen.
const CHECKS = {
  under: [['neck', ['coat', 'skirt', 'obi']], ['tail', ['skirt', 'coat', 'obi']], ['armF', ['coat', 'skirt', 'obi']], ['sleeveF', ['coat', 'skirt', 'obi']], ['back', ['face', 'hair']], ['fins', ['face']]],
  // (the near sleeve isn't one with the coat everywhere: below the armpit, and wherever the arm crosses in front of her,
  // its edge keeps its line so the arm reads; at the shoulder it is, which 'shoulder N' below checks)
  oneOf: [['armN'], ['armF'], ['sleeveF', 'neck', 'skirt', 'coat', 'obi'], ['hair', 'locks'], ['tail']],
  visible: [['tag', 0.85, 'calm']],
  // (joins: these parts drawn alone stay one piece, with no gap anywhere along these lines between join points, and
  // no outline across them unless `seamless: false` (a cuff's edge over the arm, the chin and collar over the neck);
  // `gapsWith`: more parts that may fill a gap (the forearm between a bent arm's sleeve and the coat); `seamless`
  // can list which paths must have no line (the shoulder's top; the sleeve's edge over the underarm is a real fold))
  // (arm poses tried as well: raised high, out to the sides, hands on hips, one back and one forward)
  poses: [
    { pose: { shN: -150, elN: 20, shF: 150, elF: -20 }, hands: { N: 'open', F: 'open' }, pail: { on: 'floor' } },
    { pose: { shN: -90, elN: 10, shF: 90, elF: -10 }, hands: { N: 'point', F: 'rest' }, pail: { on: 'floor' } },
    { pose: { shN: -60, elN: 80, shF: 50, elF: -70 }, hands: { N: 'open', F: 'rest' }, pail: { on: 'floor' } },
    { pose: { shN: 50, elN: 40, shF: -60, elF: -40 }, hands: { N: 'rest', F: 'grip' }, pail: { on: 'F' } },
    { pose: { shN: -120, elN: 110, shF: 30, elF: -100 }, hands: { N: 'grip', F: 'rest' }, pail: { on: 'none' } },
  ],
  joins: [
    ['shoulder N', ['sleeveN', 'coat'], [['cornerN', 'shN'], ['sideN', 'armN']], 3, { gapsWith: ['armN'], seamless: [0] }],
    ['shoulder F', ['sleeveF', 'coat'], [['cornerF', 'shF'], ['sideF', 'armF']], 3, { gapsWith: ['armF'], seamless: [0] }],
    ['elbow N', ['sleeveN', 'armN'], [['shN', 'elN', 'wrN']], 3, { seamless: false }],
    ['elbow F', ['sleeveF', 'armF'], [['shF', 'elF', 'wrF']], 3, { seamless: false }],
    // (where the arm comes out of its sleeve, from the middle of the opening to just past the cuff: no line across it)
    ['arm exit N', ['sleeveN', 'armN'], [['mouthN', 'exitN']], 3],
    ['arm exit F', ['sleeveF', 'armF'], [['mouthF', 'exitF']], 3],
    ['wrist N', ['armN'], [['wrN', 'handN']]],
    ['wrist F', ['armF'], [['wrF', 'handF']]],
    ['neck', ['neck', 'coat', 'face'], [['stern', 'chin']], 3, { seamless: false }],
  ],
  // (holes: the empty inside of a sleeve, its colour, never shows across the arm between the wrist and the middle of
  // the sleeve's opening: the arm is seen going in)
  holes: [['sleeve N mouth', ['mouthN', 'wrN'], '#141c3c'], ['sleeve F mouth', ['mouthF', 'wrF'], '#141c3c']],
};
export const LAMIATRAINEE_ART = { pad: 12, walk: 8, idle: 8, attack: 5, stride: R.stride, atkMs: [110, 180, 340, 240], draw: R.still, rig: R.rig, noHop: true, ownFall: true, checks: CHECKS };
export const LAMIATRAINEE_SIZE = { w: 24, h: Math.round(R.H * 0.95 * SIZE), speed: R.speed };
export const LAMIATRAINEE_POOL = POOL;
