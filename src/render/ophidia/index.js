// Madame Ophidia on screen (2026-12-08, the head of the Lamia clan: the Proprietress, the Grand Bath's field boss). She
// moves on her own copy of the serpent base's rig (./base.js), with her own moves and acts on top (./moves.js), painted
// part by part on those bones every frame by this painter, drawn at 1.34 of the base's size (the biggest of her clan):
//   - every part of her (./art.js, her head ./head.js) is a piece of the bosses' kit, cached at each level of detail,
//     placed on its bone; her kimono's skirt, body, obi and neck drawn outlines first, then fills, as one garment;
//   - her shoulders are skinned between chest and arm, her sleeves built live from her arms every frame, each with its
//     long hanging pocket swung by its own spring;
//   - her tail is built live along the rig's four tail bones, one piece from hips to tip;
//   - her fan rides in her near hand (or her far one, or lies on the floor: a.ophFan), as open as her acts say;
//   - her obi bow, the bead strand on her hairpin and her fin-ears swing on little springs a beat behind her.
import { ophidiaRig } from './base.js';
import { clamp, drawPiece } from '../bossart/kit.js';
import { shown, noLines, PARTVIEW } from '../partview.js';
import { K, JD, HEAD_AT, HEAD_S, INSIDE, coatPiece, coatBody, skirtPiece, obiPiece, bowPiece, BOW_KNOT, neckPiece, sleeveItems, capItems, forearmPiece, forearmPath, handPiece, fanPiece, FAN_STEPS, TAIL, tailItems, ARM_SHIFT } from './art.js';
import { headBack, headFace, headHair, biraPiece, BIRA_ROOT, finPiece, FIN_ROOT, tongue } from './head.js';
import { MOVES, POOL, ophidiaAct, ophidiaFx } from './moves.js';
import { glide, turnPhi } from '../lamiakit/glide.js';

// each bone's joint (design units)
const PIVOT = { torso: JD.hip, waistB: JD.navel, chest: JD.ribs, neckB: JD.stern, head: JD.neck, armFu: JD.shF, armFf: JD.elF, handF: JD.wrF, armNu: JD.shN, armNf: JD.elN, handN: JD.wrN, lower: JD.serp0, tailA: JD.serp0, tailB: JD.serp1, tailC: JD.serp2 };
const S3 = K / 3;
// her glide's bends (design units; the clan's glide, ../lamiakit/glide.js, says what each is): a madame never
// wriggles: the bends all but gone, her tail flowing after her like a gown's train
const GLIDE = { amp: 4, len: 200, view: 0.32, near: 0.006, from: -22, grow: 90, floor: 14, turn: 0.7 };
const boneM = (a, bone) => {
  const M = a.blMat(bone);
  const [px, py] = PIVOT[bone];
  return [M[0] * S3, M[1] * S3, M[2] * S3, M[3] * S3, M[4] - (M[0] * px + M[2] * py) * S3, M[5] - (M[1] * px + M[3] * py) * S3];
};
const apply = (M, [x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
const angOf = (M) => Math.atan2(M[1], M[0]);
let COLLAR = null;
let BODY = null;
const collarCut = () => {
  const p = new Path2D();
  p.rect(9.4, -191, 5.4, 19);
  return p;
};
const clipOut = (ctx, cut) => {
  for (const [path, frame] of cut) {
    const p = new Path2D();
    p.rect(-1e4, -1e4, 2e4, 2e4);
    p.addPath(path, new DOMMatrix(frame));
    ctx.clip(p, 'evenodd');
  }
};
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
const headFrame = (M) => {
  const [hx, hy] = HEAD_AT;
  return [M[0] * HEAD_S, M[1] * HEAD_S, M[2] * HEAD_S, M[3] * HEAD_S, M[4] + M[0] * hx + M[2] * hy, M[5] + M[1] * hx + M[3] * hy];
};
const frameAt = (c, ang) => [Math.cos(ang) * S3, Math.sin(ang) * S3, -Math.sin(ang) * S3, Math.cos(ang) * S3, c[0], c[1]];

// Her face this moment: beaten, an act's or a move's face (a.ophFace), else her heavy-lidded look with a slow languid
// blink now and then (a boss: a hit only flickers across her face, her act decides that).
function faceOf(a, m) {
  if ((m?.hp ?? 1) <= 0 || a.face === 'dead') return 'beaten';
  if (a.ophFace) return a.ophFace;
  const q = (a.t + ((m?.uid ?? 0) % 7) * 0.83) % 5.4;
  return q < 0.06 ? 'lid2' : q < 0.18 ? 'blink' : q < 0.26 ? 'lid2' : 'idle';
}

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

function paintOphidia(ctx, a) {
  if (!a.blMat) return;
  const m = a.m;
  const st = (a.mo.oph ??= {});
  const dt = Math.max(0, Math.min(0.05, a.now - (st.last ?? a.now)));
  st.last = a.now;
  const alpha = clamp(a.alpha ?? 1, 0, 1);
  const flash = clamp((a.flash ?? 0) * 6, 0, 0.85);
  const B = {};
  for (const n of Object.keys(PIVOT)) B[n] = boneM(a, n);
  const face = faceOf(a, m);

  // (the springs: the head's turn drives her bead strand and fins; the waist's sway her bow; each elbow's swing its
  // sleeve's pocket)
  const hV = velOf(st, 'hA', angOf(B.head), dt);
  const wV = velOf(st, 'wx', B.waistB[4], dt);
  const wY = velOf(st, 'wy', B.waistB[5], dt);
  const bira = spring(st, 'bira', clamp(-hV * 0.06, -0.5, 0.5) + (a.ophBira ?? 0), dt, 70, 5);
  const fin = spring(st, 'fin', clamp(-hV * 0.04, -0.4, 0.4) + (a.ophFin ?? 0), dt, 160, 12);
  const bow = spring(st, 'bow', clamp(-wV * 0.02 + wY * 0.012, -0.4, 0.4) + (a.ophBow ?? 0), dt, 80, 7);
  const tam = {};
  for (const k of ['N', 'F']) {
    const e = apply(B[`arm${k}f`], JD[`el${k}`]);
    const ev = velOf(st, `e${k}`, e[0] / S3, dt);
    tam[k] = spring(st, `tam${k}`, clamp(-ev * 0.006, -0.6, 0.6) + (a.ophTam ?? 0) * (k === 'N' ? 1 : -0.7), dt, 50, 5);
  }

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

  // her fan: in her near hand, her far one, or on the floor (a.ophFan from her acts); handed between them smoothly
  const fn = a.ophFan ?? { on: 'N' };
  const grip = (k) => apply(B[`hand${k}`], [JD[`wr${k}`][0] + (k === 'N' ? 1 : -1) * 2.2, JD[`wr${k}`][1] + 5]);
  const fanAt = (on) => {
    if (on === 'N' || on === 'F') {
      const rel = angOf(B[`hand${on}`]) + (fn.ang ?? 0);
      const ab = clamp(fn.abs ?? 1, 0, 1);
      return [grip(on), rel + Math.atan2(Math.sin((fn.ang ?? 0) - rel), Math.cos((fn.ang ?? 0) - rel)) * ab];
    }
    // on the floor at x in her rig's space, lying on its side
    return [[(fn.x ?? 40) * S3, -2 * S3], fn.ang ?? Math.PI / 2];
  };
  let fanM = null;
  let fanOn = fn.on;
  if (fn.on && fn.on !== 'none') {
    let [c, ang] = fanAt(fn.on);
    if (fn.from && fn.from !== fn.on && (fn.k ?? 1) < 1) {
      const k = clamp(fn.k ?? 1, 0, 1);
      const [c0, a0] = fanAt(fn.from);
      const da = Math.atan2(Math.sin(ang - a0), Math.cos(ang - a0));
      const arc = Math.sin(Math.PI * k) * 10 * S3;
      c = [c0[0] + (c[0] - c0[0]) * k, c0[1] + (c[1] - c0[1]) * k - arc];
      ang = a0 + da * k * 1.5 - da * 0.5 * k * k;
      if (k < 0.95) fanOn = 'free';
    }
    fanM = frameAt(c, ang);
  }
  const fanNow = () => fanPiece(Math.round(clamp(fn.open ?? 0, 0, 1) * FAN_STEPS));
  const hands = a.ophHands ?? {};
  const H = headFrame(B.head);

  const dOf = (bone, j) => {
    const p = apply(B[bone], JD[j]);
    return [p[0] / S3, p[1] / S3];
  };
  // her shoulders, skinned: each point of the kimono's shoulder follows both her chest and her upper arm, by its weight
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
    const A = B[`arm${k}u`];
    const C0 = B.chest;
    const turn = Math.abs(Math.atan2(A[1], A[0]) - Math.atan2(C0[1], C0[0]));
    const t = clamp((Math.min(turn, 2 * Math.PI - turn) - 0.1) / 0.6, 0, 1);
    const tt = t * t * (3 - 2 * t);
    return { armM: new DOMMatrix(A.map((v, i) => (C0[i] + (v - C0[i]) * tt) / S3)), lead: skin(k, [10.9, -188.1], 0), collar: pts[0], collarIn: skin(k, [17.4, -185.4], 0.25), under: skin(k, [19.4, -163], 0.12), inner: skin(k, [13.4, -176], 0.05) };
  };
  const SL = {};
  for (const k of ['N', 'F']) SL[k] = sleeveItems(dOf(`arm${k}u`, `sh${k}`), dOf(`arm${k}f`, `el${k}`), dOf(`hand${k}`, `wr${k}`), k === 'N', yoke(k), tam[k]);
  const sleeve = (k) => ({ live: SL[k] });
  const cap = (k) => ({ live: CP[k] });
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
      mark(`hand${k}`, `hand${k}`, [JD[`wr${k}`][0], JD[`wr${k}`][1] + 4]);
      mark(`arm${k}`, `arm${k}u`, [JD[`sh${k}`][0] + (JD[`el${k}`][0] - JD[`sh${k}`][0]) * 0.4, JD[`sh${k}`][1] + (JD[`el${k}`][1] - JD[`sh${k}`][1]) * 0.4]);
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
  const draw = (pc, M, mode, rot, about, cut) => (pc.fn ? mode !== 'line' && pc.fn() : pc.live ? live(pc.live, mode, cut) : put(ctx, pc, M, mode, flash, rot, about, cut));
  const group = (list) => {
    const on = list.filter(([n]) => shown(n));
    for (const [, pc, M, rot, about, cut] of on) draw(pc, M, 'line', rot, about, cut);
    for (const [, pc, M, rot, about] of on) draw(pc, M, 'fill', rot, about);
  };
  const one = (n, pc, M, rot, about, cut) => shown(n) && draw(pc, M, 'both', rot, about, cut);
  // (the forearm coming out of its sleeve: the cuff's band, then the forearm again inside the sleeve's mouth over it,
  // fading into the dark inside)
  const intoSleeve = (k) => {
    const S = SL[k];
    if (!shown(`sleeve${k}`)) return;
    live(S.lip, 'fill');
    if (shown(`arm${k}`)) {
      ctx.save();
      const T0 = ctx.getTransform();
      ctx.transform(S3, 0, 0, S3, 0, 0);
      ctx.clip(S.mouth);
      ctx.setTransform(T0);
      group([[`arm${k}`, forearmPiece(k), B[`arm${k}f`]]]);
      live(S.inside, 'fill');
      ctx.restore();
    }
  };
  const arm = (k) => {
    if (fanM && fanOn === k) one('fan', fanNow(), fanM);
    group([[`arm${k}`, forearmPiece(k), B[`arm${k}f`]], [`hand${k}`, handPiece(k, hands[k] ?? 'rest'), B[`hand${k}`]]]);
  };
  // How far her far arm reaches forward across her front (0 behind, 1 in front): its hand ahead of its elbow (she faces
  // +x). Her far arm hangs from the shoulder behind her, so it's drawn under the kimono; reaching forward, to her obi,
  // her chest, her face, it crosses in front of her and is drawn again over everything but her near arm (eased in as
  // it swings forward, so it never pops), kept out of its own sleeve. Its elbow out ahead of its shoulder counts too: a
  // forearm raised straight up to her cheek (the Coiled Embrace's laugh) points neither way, and flipped her arm behind
  // and back again for a few frames, see-through in between.
  const sF = apply(B.armFu, JD.shF);
  const eF = apply(B.armFf, JD.elF);
  const wF = apply(B.handF, JD.wrF);
  const ahead = (p, q) => clamp(((p[0] - q[0]) / S3 - 1) / 4, 0, 1);
  const reach = Math.max(ahead(wF, eF), ahead(eF, sF));
  const farFront = reach * reach * (3 - 2 * reach);
  if (PARTVIEW.front) PARTVIEW.front.sleeveF = farFront;
  ctx.save();
  ctx.globalAlpha = alpha;
  // 1. behind her: the big bow at her back, the back of her hair
  one('bow', bowPiece(), B.waistB, bow, BOW_KNOT);
  one('back', headBack(), H);
  // 2. her far arm: forearm and hand (its sleeve is part of the kimono, below), her fan if it's in that hand
  arm('F');
  // 3. her tail, and her fan if it's lying on the floor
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
  if (fanM && fanOn === 'floor') one('fan', fanNow(), fanM);
  // 4. her kimono as one garment: the far sleeve and the neck first, under it, then skirt and body; the obi on top
  group([['sleeveF', sleeve('F'), null, 0, null, shown('armF') ? [[forearmPath('F'), B.armFf]] : null], ['sleeveF', { fn: () => intoSleeve('F') }], ['neck', neckPiece(), B.neckB], ['skirt', skirtPiece(), B.torso], ['coat', coatPiece(), B.chest], ['coat', cap('F')], ['coat', cap('N')]]);
  // (the obi over it with its own full outline: a stiff brocade sash on top of the kimono, crisp where the far sleeve
  // hangs behind it)
  one('obi', obiPiece(), B.waistB);
  // 5. her head: fin-ears, face, tongue, hair, the bead strand swinging off her pin
  for (const s of [-1, 1]) one('fins', finPiece(s), H, -fin * s, FIN_ROOT[s]);
  one('face', headFace(face), H);
  if ((a.ophTongue ?? 0) > 0.02 && shown('face') && m?.hp > 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.transform(...H);
    tongue(ctx, a.ophTongue, a.t * 22, 0.3);
    ctx.restore();
  }
  one('hair', headHair(), H);
  one('bira', biraPiece(), H, bira * 0.9, BIRA_ROOT);
  // (her far arm again, over her front, when it reaches forward: see farFront)
  // (its sleeve comes across with it, the forearm in its mouth as always; the kimono's shoulder cap painted over the
  // sleeve's top again, fill only, so the shoulder join is the same as ever)
  if (farFront > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * farFront;
    arm('F');
    // (no outline at the shoulder's corner itself: the shoulder join stays seamless)
    const cn = skin('F', [18.4, -182.6], 0.45);
    const corner = new Path2D();
    corner.ellipse(cn[0], cn[1], 4.5, 4.5, 0, 0, Math.PI * 2);
    if (shown('sleeveF')) {
      live(SL.F, 'line', [[corner, [S3, 0, 0, S3, 0, 0]], ...(shown('armF') ? [[forearmPath('F'), B.armFf]] : [])]);
      live(SL.F, 'fill');
    }
    intoSleeve('F');
    if (shown('coat')) {
      live(CP.F, 'fill');
      // (and the sleeve's own edge again below the cap, its outer half as everywhere, so it reads as cloth hanging in
      // front of her)
      if (shown('sleeveF')) {
        ctx.save();
        clipOut(ctx, [[corner, [S3, 0, 0, S3, 0, 0]], [CP.F.path, [S3, 0, 0, S3, 0, 0]], [SL.F.body, [S3, 0, 0, S3, 0, 0]], [SL.F.bag, [S3, 0, 0, S3, 0, 0]], ...(shown('armF') ? [[forearmPath('F'), B.armFf]] : [])]);
        live(SL.F, 'line');
        ctx.restore();
      }
    }
    ctx.restore();
  }
  // 6. her fan flying free, then her near arm (the fan under its fingers), its sleeve
  if (fanM && fanOn === 'free') one('fan', fanNow(), fanM);
  arm('N');
  // (no outline at the shoulder's corner itself, as on her far side: swung far back for the Steam Fan, the sleeve's
  // edge ran across it)
  // (only inside her: the corner's own point sits on her outline, which stays, so the cut runs from just inside it
  // along the seam to the shoulder joint, a narrow band)
  const cnN = skin('N', [18.4, -182.6], 0.45);
  const shJ = apply(B.armNu, JD.shN);
  // (one clip per dot: overlapping dots in one path would cancel each other out under the even-odd rule)
  const seamN = [];
  for (let u = 0.15; u <= 1.001; u += 0.05) {
    const dot = new Path2D();
    dot.ellipse(cnN[0] + (shJ[0] / S3 - cnN[0]) * u, cnN[1] + (shJ[1] / S3 - cnN[1]) * u, 2.6, 2.6, 0, 0, Math.PI * 2);
    seamN.push([dot, [S3, 0, 0, S3, 0, 0]]);
  }
  one('sleeveN', sleeve('N'), null, 0, null, [...seamN, ...(shown('coat') ? [[(COLLAR ??= collarCut()), B.chest], [CP.N.path, [S3, 0, 0, S3, 0, 0]]] : []), ...(shown('armN') ? [[forearmPath('N'), B.armNf]] : [])]);
  if (shown('sleeveN') && !noLines()) {
    const S = SL.N;
    ctx.save();
    clipOut(ctx, [...seamN, [S.body, [S3, 0, 0, S3, 0, 0]], [S.bag, [S3, 0, 0, S3, 0, 0]], ...(shown('coat') ? [[(BODY ??= coatBody()), B.chest], [CP.N.path, [S3, 0, 0, S3, 0, 0]]] : [])]);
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
    const fanTip = fanM && fanOn !== 'floor' ? apply(fanM, [0, -22]) : null;
    ophidiaFx(ctx, a, m, { S3, fanAt: fanM ? [fanM[4], fanM[5]] : null, fanTip, handF: grip('F'), handN: grip('N'), mouth: apply(H, [2.4, 22.4]), head: apply(H, [0, -10]), bira: apply(H, [BIRA_ROOT[0], -40]), tip: [tp[tp.length - 1][0] * S3, tp[tp.length - 1][1] * S3] });
  }
}

// her own fit of the base's joints: each arm moved by ARM_SHIFT, in the base's units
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
const R = ophidiaRig((ctx, a) => paintOphidia(ctx, a), { moves: MOVES, act: ophidiaAct, fit: fitArms, solo: true });
// (she's drawn at 1.34 of the base's size, about her feet)
export const SIZE = 1.34;
const drawRig = R.rig.draw;
R.rig.draw = (ctx, m, a) => {
  ctx.save();
  ctx.scale(SIZE, SIZE);
  drawRig(ctx, m, Object.assign(a, { m }));
  ctx.restore();
};
// Her part checks (tools/partcheck.html, render/partview.js): the neck under her kimono, the tail and the bow at her
// back under it too, the back hair under her face; each forearm and hand one shape, the kimono one garment, the tail
// one piece; her bow's wings and both her hands always seen. (`pail` in a pose is her fan, the clan's word.)
const CHECKS = {
  under: [['neck', ['coat', 'skirt', 'obi']], ['tail', ['skirt', 'coat', 'obi']], ['sleeveF', ['coat', 'skirt', 'obi']], ['bow', ['coat', 'skirt', 'obi']], ['back', ['face', 'hair']], ['fins', ['face']]],
  oneOf: [['armN', 'handN'], ['armF', 'handF'], ['sleeveF', 'neck', 'skirt', 'coat'], ['obi'], ['hair'], ['tail']],
  // (both hands always show: her far one used to hang hidden behind her kimono, the player 2026-12-08)
  visible: [['bow', 0.3, 'calm'], ['handN', 0.5, 'all'], ['handF', 0.5, 'all']],
  // (her casts played through too, so a hand hidden through a whole cast is caught: world/ophidia.js lengths)
  casts: [['entrance', 3.4], ['steamfan', 2.4], ['coilthrow', 2.2], ['geyser', 2.2], ['overflow', 2.6], ['towel', 2.4], ['rent', 3], ['embrace', 3]],
  poses: [
    { pose: { shN: -150, elN: 20, shF: 150, elF: -20 }, hands: { N: 'open', F: 'open' }, pail: { on: 'floor', open: 1 } },
    { pose: { shN: -90, elN: 10, shF: 90, elF: -10 }, hands: { N: 'point', F: 'rest' }, pail: { on: 'N', open: 0, ang: 1.57 } },
    { pose: { shN: -60, elN: 80, shF: 50, elF: -70 }, hands: { N: 'open', F: 'laugh' }, pail: { on: 'none' } },
    { pose: { shN: 50, elN: 40, shF: -60, elF: -40 }, hands: { N: 'grip', F: 'beckon' }, pail: { on: 'N', open: 1, ang: 0.2 } },
    { pose: { shN: -120, elN: 110, shF: 30, elF: -100 }, hands: { N: 'grip', F: 'rest' }, pail: { on: 'N', open: 0.5, ang: -0.3 } },
  ],
  joins: [
    ['shoulder N', ['sleeveN', 'coat'], [['cornerN', 'shN'], ['sideN', 'armN']], 3, { gapsWith: ['armN'], seamless: [0] }],
    ['shoulder F', ['sleeveF', 'coat'], [['cornerF', 'shF'], ['sideF', 'armF']], 3, { gapsWith: ['armF'], seamless: [0] }],
    ['elbow N', ['sleeveN', 'armN'], [['shN', 'elN', 'wrN']], 3, { seamless: false }],
    ['elbow F', ['sleeveF', 'armF'], [['shF', 'elF', 'wrF']], 3, { seamless: false }],
    ['arm exit N', ['sleeveN', 'armN'], [['mouthN', 'exitN']], 3],
    ['arm exit F', ['sleeveF', 'armF'], [['mouthF', 'exitF']], 3],
    ['wrist N', ['armN', 'handN'], [['wrN', 'handN']]],
    ['wrist F', ['armF', 'handF'], [['wrF', 'handF']]],
    ['neck', ['neck', 'coat', 'face'], [['stern', 'chin']], 3, { seamless: false }],
  ],
  holes: [['sleeve N mouth', ['mouthN', 'wrN'], INSIDE], ['sleeve F mouth', ['mouthF', 'wrF'], INSIDE]],
};
export const OPHIDIA_ART = { pad: 14, walk: 8, idle: 8, attack: 5, stride: R.stride, atkMs: [110, 180, 340, 240], draw: R.still, rig: R.rig, noHop: true, ownFall: true, checks: CHECKS };
export const OPHIDIA_SIZE = { w: 44, h: Math.round(R.H * 0.95 * SIZE), speed: R.speed };
export const OPHIDIA_POOL = POOL;
