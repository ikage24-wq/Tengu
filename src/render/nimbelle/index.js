// Nimbelle, the bottle's own rain cloud (2026-12-11): the Sky Garden's field boss, made from scratch the way Lady
// Fubuki was. A young woman made of cloud, floating with no feet, stuck under the glass since the bottle tipped over
// ("keep UPRIGHT") and sulking about it. Built on her own dressed copy of the blank bases' rig (rig.js) on the spirit
// build (body.js: legless, she glides); her head painted in head.js.
// Step 1: her head; the player picked eye B, hair C and deep warm brown skin of the samples (2026-12-12; head.js).
// Step 2 (the player: "Yes, do her outfit"): her raincoat-dress, the bottle's label tied as her sash, her cloud lower
// body drizzling, her tiny umbrella (outfit.js), her hands (hands.js).
// Step 3 (the player: "Yes, step 3"): her idle, her moods (sulky, stormy, a rainbow when beaten), her glide and her turn
// (act.js). Her entrance and her fight come next, on the player's yes.
import { dressRig } from './rig.js';
import { drawHeadBack, drawHeadFront, G as HG, skinOf } from './head.js';
import { makeOutfit } from './outfit.js';
import { makeHands } from './hands.js';
import { nimbelleAct, other, TURN } from './act.js';
import { PIECE_LOG } from '../bossart/kit.js';
import { PARTVIEW, shown } from '../partview.js';

// (her body's skin follows her head's skin switch, read live each frame: head.js SKIN_STYLES)
const LW = 2;
const BODY_SKIN = {
  get lt() { return skinOf().body.lt; },
  get base() { return skinOf().body.base; },
  get sh() { return skinOf().body.sh; },
  get deep() { return skinOf().body.deep; },
  get ink() { return skinOf().body.ink; },
  guides: false,
  out: LW,
};
const W = makeOutfit({ ink: '#545b9e', lw: LW });
// (her hands are drawn in the rig's own space, smaller than the kid units the clothes use: a fine line)
// (their ink her skin's deep shade, not the face's dark line: on slim fingers a dark rim reads as claws)
const HANDS = makeHands({ ink: '#5a3226', lw: LW * 0.3, skin: () => ({ ...skinOf().body, flush: skinOf().SK.blush }) });

function enter(ctx, a, D, bone) {
  D.frame(ctx, a, bone);
  const p = D.J[D.PIV[bone]];
  ctx.scale(D.SC, D.SC);
  ctx.translate(-p[0], -p[1]);
}

// ---------- Head ----------
// (the spirit mannequin's head middle, in the base's own units, and how big her painted head is drawn on it: the
// same base as Yuki-onna's, her measures to start from; set down onto her neck by HDROP, 1.25 so her chin clears her
// neckline by the head check's 2%)
const HCX = 79.2;
const HCY = 53.4;
const HS = 1.18;
const HDROP = 1.25;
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
  const q = a.nb ?? {};
  q.lsx = Math.round(hsx * (1 - (a.turnF ?? 0)) * 4) / 4 || 0;
  const flash = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  if (part === 'back') drawHeadBack(ctx, a, mode, q, flash);
  else drawHeadFront(ctx, a, mode, q, flash);
  ctx.restore();
}

// ---------- Her pose (her act: act.js; which hand holds her umbrella; her hands) ----------
// (at the side change, the umbrella hand's springs (fingers and sleeves) go with her hand to its new side)
function swapSides(a) {
  const st = a.mo.nbHandSt;
  if (st) {
    const n = {};
    for (const [k, v] of Object.entries(st)) n[k.replace(/^(s?)([FN])/, (_, s2, X) => `${s2}${other(X)}`)] = v;
    a.mo.nbHandSt = n;
  }
}
function pose(m, a, out) {
  if (a.mo) {
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    const hd = (a.mo.nbHold ??= { side: 'N', sx });
    if (hd.sx !== sx) {
      hd.side = other(hd.side);
      hd.sx = sx;
      swapSides(a);
      a.nbSwapped = true;
    } else a.nbSwapped = false;
    a.nbHold = hd.side;
  }
  const q = (a.nb ??= {});
  q.face ??= 'sulky';
  q.mouth = m.sayMouth ?? null;
  a.nbw ??= { umb: { ang: -0.34, open: 1, spin: 0 } };
  if (!out || !a.mo) {
    q.face = m.faceTest ?? q.face;
    return;
  }
  const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
  // (her cloud's breathing and her drizzle, each on its own carried clock; quicker as it pours)
  a.mo.nbCloudPh = ((a.mo.nbCloudPh ?? 0) + dt * 0.22) % 1;
  a.mo.nbRainPh = ((a.mo.nbRainPh ?? 0) + dt * (0.55 + 0.35 * (a.nbw.rain ?? 0))) % 1;
  const hands = nimbelleAct(m, a, out, q);
  // (as her drawing changes sides her arms change jobs, each hand staying just where it is on screen (act.js FRONT_ARMS):
  // their springs set onto their new poses that frame, or they'd slide over from the old ones)
  if (a.nbSwapped && a.mo.rig) {
    for (const X of ['N', 'F']) for (const c of ['sh', 'el', 'hw', 'shrug']) {
      const sp = a.mo.rig[c + X];
      if (sp && out[c + X] != null) Object.assign(sp, { x: out[c + X], v: 0 });
    }
  }
  HANDS.handRig(m, a, dt, hands);
}

// Her body is drawn live each frame, not from cached pieces, so the checks that read the piece log (tests/turns.test.js)
// would see only her head. While they listen, she logs a small mark on each joint and on her hem and coat front, in the
// frame each is really drawn in; and her collar's top, where her neck comes up out of her coat, for the head check's
// posture test (tests/human-heads.test.js). Nothing is drawn.
// [key (N/F the side), bone, joint name or a point in kid units]
const MARKS = [
  ['hand:N', 'handN', 'wrN'], ['hand:F', 'handF', 'wrF'], ['elbow:N', 'armNf', 'elN'], ['elbow:F', 'armFf', 'elF'],
  ['shoulder:N', 'armNu', 'shN'], ['shoulder:F', 'armFu', 'shF'], ['neck', 'head', 'neck'], ['hip', 'torso', 'hip'],
  ['hem:N', 'torso', [97.6, 117]], ['hem:F', 'torso', [62.4, 117]], ['hem', 'torso', [79, 118]], ['front', 'waistB', [83.2, 90]],
];
function logCollar(ctx, a, D) {
  if (!PIECE_LOG.on) return;
  for (const [k, bone, j] of MARKS) {
    const q = !Array.isArray(j) ? null : k === 'front' ? [W.frontX(a), j[1]] : k.startsWith('hem') ? [j[0] + W.hemShift(a), j[1]] : j;
    const p = q ? [(q[0] - D.J[D.PIV[bone]][0]) * D.SC, (q[1] - D.J[D.PIV[bone]][1]) * D.SC] : D.loc(j, bone);
    ctx.save();
    D.frame(ctx, a, bone);
    PIECE_LOG.list.push({ pc: { key: `nb:mark:${k}`, box: [p[0] - 1, p[1] - 1, p[0] + 1, p[1] + 1] }, m: ctx.getTransform(), a: 0 });
    ctx.restore();
  }
  ctx.save();
  D.frame(ctx, a, 'chest');
  const c = (x, y) => [(x - D.J.ribs[0]) * D.SC, (y - D.J.ribs[1]) * D.SC];
  const pts = [c(75.2, 69.6), c(80, 69.6), c(84.8, 69.6), c(84.8, 71.4), c(75.2, 71.4)];
  PIECE_LOG.list.push({ pc: { key: 'nb:collar', box: [-1, -1, 1, 1], P: { items: [{ path: { p: pts } }] } }, m: ctx.getTransform(), a: 0 });
  ctx.restore();
}

const DRESS = {
  id: 'nimbelle',
  skin: BODY_SKIN,
  liveHead: true,
  noMoves: true,
  // (her own cloud in place of the spirit's wisp; her bare arms never drawn: her sleeves are her arms, wrist to shoulder,
  // so no skin or brown outline peeks out round them as they bend)
  hide: ['lower', 'armN', 'armF'],
  // (each piece named for the part check, tools/partcheck.html: her sleeve is part of its arm, her coat's top and skirt
  // one garment 'coat', her cloud her lower body)
  fx: (ctx, m, a, S, matOf, D) => {
    if (shown('rain')) W.drizzle(ctx, a, D);
  },
  under2: (ctx, m, a, S, matOf, D) => {
    // (her rainbow, beaten, behind everything)
    if (shown('rainbow')) W.rainbow(ctx, a, D);
    if (shown('cloud')) W.cloudBack(ctx, a, D);
    if (shown('bow')) {
      W.sashTails(ctx, a, 'line', D);
      W.sashTails(ctx, a, 'fill', D);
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
    // (her coat's skirt over the bottom of her body, her cloud's front puffs over its hem, then the coat's top, the
    // collar and the label inside her outline)
    torsoSkin: (ctx, a, mode, S, D) => {
      if (shown('coat')) {
        W.skirt(ctx, a, mode, D);
        W.top(ctx, a, mode, D);
      }
      if (shown('cloud')) W.cloudFront(ctx, a, mode, D);
      if (shown('collar')) W.collar(ctx, a, mode, D);
      if (shown('sash')) W.sash(ctx, a, mode, D);
      if (mode === 'fill') logCollar(ctx, a, D);
    },
    head: (ctx, a, mode, S, D) => {
      if (shown('head')) head(ctx, a, mode, D, 'front');
      // (her umbrella over her hair, its canopy above it, in whichever hand holds it; her far hand holding it drawn
      // here too, over her, so neither is ever lost behind her hair)
      const T = a.nbHold ?? 'N';
      if (shown('umbrella')) W.umbrella(ctx, a, mode, D, T);
      // (stormy: her little thundercloud over it)
      if (mode === 'fill' && shown('thunder')) W.thunder(ctx, a, D, T);
      if (T === 'F') {
        if (PARTVIEW.front) PARTVIEW.front.handF = 1;
        if (shown('handF')) HANDS.hand(ctx, a, mode, 'F');
      }
    },
    handFskin: (ctx, a, mode) => {
      if ((a.nbHold ?? 'N') !== 'F' && shown('handF')) HANDS.hand(ctx, a, mode, 'F');
    },
    handNskin: (ctx, a, mode) => {
      if (shown('handN')) HANDS.hand(ctx, a, mode, 'N');
    },
  },
  // (the part check's join points: where each sleeve meets her body at the shoulder, top and underarm; her coat's
  // waist either side, where its top meets its skirt under the sash)
  points: (a, D) => {
    const P = {};
    for (const k of ['N', 'F']) {
      const q = W.sleeveEnds(a, k);
      if (q) Object.assign(P, { [`top${k}`]: q.top, [`pit${k}`]: q.pit, [`cuff${k}`]: q.cuff });
    }
    const T = (x, y) => D.at(a, 'torso', [(x - D.J.hip[0]) * D.SC, (y - D.J.hip[1]) * D.SC]);
    P.waistF = T(D.J.navel[0] - 7.4, 94.4);
    P.waistN = T(D.J.navel[0] + 7.4, 94.4);
    return P;
  },
  pose,
  turn: TURN,
  // (her hands soft: they trail a little at the wrist)
  wristLag: 0.4,
};
const R = dressRig('spirit', DRESS);
// Her part checks (tools/partcheck.html): her far arm, back hair and sash tails under her body and coat; each arm one
// shape with its sleeve, her coat one shape; her face, sash and umbrella always seen; each sleeve one cloth with her
// coat at the shoulder, no line along the seam; her coat's top and skirt one garment at the waist; all of it one cloth
// in one light.
const CHECKS = {
  lines: 'outer',
  under: [['armF', ['body', 'coat']], ['handF', ['body', 'coat']], ['hairBack', ['head', 'body', 'coat']], ['bow', ['body', 'coat']]],
  oneOf: [['armN'], ['armF'], ['coat']],
  visible: [['head', 0.8, 'calm'], ['sash', 0.6, 'calm'], ['umbrella', 0.6, 'all']],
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
  cloth: [[['armN', 'armF', 'coat', 'sash']]],
};
export const NIMBELLE_ART = { pad: 24, walk: 8, idle: 8, attack: 5, stride: R.stride, atkMs: [120, 420, 220, 260], draw: R.still, rig: R.rig, noHop: true, checks: CHECKS };
export const NIMBELLE_SIZE = { w: Math.round(R.w), h: Math.round(R.h), speed: Math.round(R.speed) };
