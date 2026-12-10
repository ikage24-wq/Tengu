// The Yuki-onna on screen, "Holiday Mode" (2026-12-10, Frozen Peak's snow women; concept tv/studio/concept/peak-lineup.png).
// She floats on her own copy of the spirit base's rig (./base.js: its bones and springs), with her own moves and acts on
// top (./moves.js), and is painted part by part on those bones every frame by this painter:
//   - her fixed parts (./art.js, ./head.js) are pieces of the bosses' kit, cached as pictures and placed on their bones;
//     parts that make one shape (each sleeve with its hand, her kimono) are drawn outlines first, then fills;
//   - her clothes are never stiff (the player, 2026-12-09: "add more frames and motion to them"): her kimono is cloth
//     built live every frame, its hem seven weights on their own springs (the corners looser, so a swing ripples
//     across it), trailing as she glides, swinging on past when she stops, flaring out round her as she spins with its
//     coral lining showing; each long sleeve hangs from her forearm by its own two sprung corners, so it drapes down
//     whatever her arm does, swings after it and flies out as she flings her arms; her long hair sways behind her from
//     its root; her far lock, her braid and her obi's bow each swing on their own springs; her mist
//     pours from under her hem and streams out behind; her moves throw all of it about on purpose as well (a.yk).
import { yukiRig } from './base.js';
import { clamp, lerp, drawPiece } from '../bossart/kit.js';
import { shown, noLines, PARTVIEW } from '../partview.js';
import { HC, HK, skinPiece, facePiece, YK_FACE_TABLE, browPiece, sheetPiece, SHEET_ROOT, crownPiece, lockPiece, LOCK_ROOT, braidPiece, BRAID_ROOT, pinPiece, PIN_AT, MOUTH_AT } from './head.js';
import { turnState } from '../mobs/turnkit.js';
import { blinker, faceSwitch } from '../bossart/face.js';
import { feel, hang } from '../bossart/sway.js';
import { apply, angOf, rippleK, hemWeight, hemState } from '../bossart/cloth.js';
import { JD, LIGHT, kimonoPainter, liningPainter, sleevePainter, neckPiece, collarPiece, obiPiece, bowPiece, BOW_AT, handPiece, fanPainter, mistPainter } from './art.js';
import { MOVES, POOL, yukiAct, yukiFx } from './moves.js';

// each bone's joint (design units)
const PIVOT = {
  torso: JD.hip, waistB: JD.navel, chest: JD.ribs, neckB: JD.stern, head: JD.neck,
  armFu: JD.shF, armFf: JD.elF, handF: JD.wrF, armNu: JD.shN, armNf: JD.elN, handN: JD.wrN,
};
const S3 = 1 / 3;
const TAU = Math.PI * 2;
const boneM = (a, bone) => {
  const M = a.blMat(bone);
  const [px, py] = PIVOT[bone];
  return [M[0] * S3, M[1] * S3, M[2] * S3, M[3] * S3, M[4] - (M[0] * px + M[2] * py) * S3, M[5] - (M[1] * px + M[3] * py) * S3];
};
const DESIGN = [S3, 0, 0, S3, 0, 0];
// (a point in the rig's space, in design units)
const des = (p) => [p[0] / S3, p[1] / S3];
const lerpP = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
function put(ctx, pc, M, mode, flash, xf = null) {
  ctx.save();
  ctx.transform(...M);
  if (xf) {
    ctx.translate(xf.dx ?? 0, xf.dy ?? 0);
    if (xf.about) {
      ctx.translate(xf.about[0], xf.about[1]);
      if (xf.rot) ctx.rotate(xf.rot);
      if (xf.shx) ctx.transform(1, 0, xf.shx, 1, 0, 0);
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
  if (a.yk?.face) return a.yk.face;
  if (a.face === 'hurt' || (a.hurtAgo ?? 9) < 0.45) return 'hurt';
  return 'idle';
}

// ---------- her kimono's hem: seven weights on springs ----------
// At rest (design units, on her hips): far to near, the front lowest in the middle, nearest you.
const HEM_N = 7;
const HEM = Array.from({ length: HEM_N }, (_, i) => {
  const w = i / (HEM_N - 1);
  return [-21 + 42.6 * w, -11 + 1.6 * Math.sin(Math.PI * w)];
});
const HEM_K = rippleK(HEM_N, 80, 46);
function hemNow(st, B, Y, dt, fwd, fr) {
  const flare = clamp(Y.flare ?? 0, -0.3, 1.6) + 0.5 * Math.sin(Math.PI * clamp(Y.spin ?? 0, 0, 1));
  const lift = Y.hemLift ?? 0;
  const wind = clamp(-fwd * 0.035, -5, 5);
  const hip = des(apply(B.torso, JD.hip));
  const out = [];
  for (let i = 0; i < HEM_N; i++) {
    const w = i / (HEM_N - 1);
    // (facing us, her hem's evened about her middle)
    const hx = HEM[i][0] - 0.4 * fr;
    const hy = HEM[i][1];
    // (carried by her hips and a little by her chest: a kimono hangs from the shoulders, so it swings round with her)
    const cH = des(apply(B.torso, [hx, hy]));
    const cC = des(apply(B.chest, [hx, hy]));
    const carried = [lerp(cH[0], cC[0], 0.25), lerp(cH[1], cC[1], 0.25)];
    // (drawn down a little towards straight below her hips: cloth hangs)
    const below = [hip[0] + hx, hip[1] + (hy - JD.hip[1])];
    let tx = lerp(carried[0], below[0], 0.3);
    let ty = lerp(carried[1], below[1], 0.3);
    const side = (w - 0.5) * 2;
    tx += side * flare * 9 + wind * (0.6 + 0.4 * Math.abs(side));
    ty += -flare * (2 + 5 * Math.abs(side)) - lift * (0.6 + 0.4 * Math.abs(side));
    const s = hemWeight(hemState(st, 'hem', i, tx, ty), tx, ty, dt, HEM_K[i]);
    out.push([s.x, s.y]);
  }
  return { hem: out, flare };
}

function paintYuki(ctx, a) {
  if (!a.blMat) return;
  const m = a.m;
  const st = (a.mo.ykP ??= {});
  const dt = Math.max(0, Math.min(0.05, a.now - (st.last ?? a.now)));
  st.last = a.now;
  const Y = a.yk ?? {};
  // (turning round: `f` how far round to face us she is; the moment her drawing changes sides, every loose part's
  // swing is turned over with it, so on screen it swings straight on through; render/mobs/turnkit.js)
  const { f, swing } = turnState(st, a, dt, { springs: ['sheetR', 'sheetS', 'bowR', 'braidR'], pairs: [['lockN', 'lockF']] });
  // (spinning, Cold Shoulder: she comes round through the front, as in a turn)
  const fr = Math.max(f, Math.sin(Math.PI * clamp(Y.spin ?? 0, 0, 1)));
  const alpha = clamp(a.alpha ?? 1, 0, 1);
  const flash = clamp((a.flash ?? 0) * 6, 0, 0.85);
  const B = {};
  for (const n of Object.keys(PIVOT)) B[n] = boneM(a, n);
  const FS = faceSwitch(st, faceOf(a, m), dt, YK_FACE_TABLE, { blink: (m?.hp ?? 1) > 0 ? blinker(st, a) : 0 });
  const face = FS.name;
  // (her speed over the ground, forward +, and how her body moves: the sway kit's feel)
  const M = feel(st, dt, { headAng: angOf(B.head), headY: B.head[5] / S3, chestY: B.chest[5] / S3, x: m?.x ?? 0, facing: a.turnSx ?? m?.dir ?? 1, scale: 3 });
  M.fwd += swing;
  const fwdS = M.fwd;

  // the springs: her hair behind (a turn about its root and a sway of its ends), her far lock and braid, the bow
  const hairAdd = (Y.hair ?? 0) * 0.35;
  const sheetR = hang(st, 'sheetR', M, dt, { turn: -0.06, walk: -0.0016, chest: 0.002, add: hairAdd * 0.4 - angOf(B.head) * 0.45, range: [-0.5, 0.5], k: 46, d: 8, lim: 0.7 });
  const sheetS = hang(st, 'sheetS', M, dt, { turn: -0.07, walk: -0.002, bob: 0.0015, add: hairAdd, range: [-0.45, 0.45], k: 44, d: 10, lim: 0.6 });
  const lockR = {};
  for (const k of ['N', 'F']) lockR[k] = hang(st, `lock${k}`, M, dt, { turn: -0.05, walk: -0.002, bob: 0.002, add: hairAdd * 0.3, range: k === 'N' ? [-0.2, 0.06] : [-0.06, 0.2], k: k === 'N' ? 70 : 62, d: 13, lim: 0.32 });
  const braidR = hang(st, 'braidR', M, dt, { turn: -0.04, walk: -0.0014, bob: 0.0015, add: hairAdd * 0.3, range: [-0.22, 0.08], k: 60, d: 12, lim: 0.3 });
  const bowR = hang(st, 'bowR', M, dt, { turn: -0.04, walk: -0.0012, bob: 0.0015, range: [-0.2, 0.2], k: 70, d: 12, lim: 0.3 });

  // her sleeves: where each one's two hanging corners are (sprung, a beat behind her arm), and its painter
  const SLV = {};
  const lightNow = LIGHT.map((p) => des(apply(B.chest, p)));
  const spinK = Math.abs(Math.sin(Math.PI * clamp(Y.spin ?? 0, 0, 1)));
  for (const k of ['N', 'F']) {
    const sh = des(apply(B[`arm${k}u`], JD[`sh${k}`]));
    const el = des(apply(B[`arm${k}f`], JD[`el${k}`]));
    const wr = des(apply(B[`hand${k}`], JD[`wr${k}`]));
    const fling = clamp(Y.slv ?? 0, -1.2, 1.4);
    // (the forearm's own down-and-back side, the side the bag hangs from: with her arm level the bag drops straight
    // down under it; with her arm hanging, it hangs down close beside it, never folding up or flaring out into a point)
    const fl = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1;
    const u2 = [(wr[0] - el[0]) / fl, (wr[1] - el[1]) / fl];
    let d2 = [-u2[1], u2[0]];
    if (d2[0] * -0.4 + d2[1] < 0) d2 = [-d2[0], -d2[1]];
    const level = Math.abs(u2[0]);
    const bag = [0, 1].map((j) => {
      const p = j ? lerpP(el, wr, 0.86) : lerpP(el, wr, 0.14);
      const len = j ? 16 : 19;
      const side = 4.6 + (1 - level) * 1.6;
      const down = len * (0.6 + 0.4 * level);
      const tx = p[0] + d2[0] * side - 1.6 * level + fling * 11 + clamp(-fwdS * 0.04, -6, 6);
      const ty = p[1] + Math.max(0, d2[1]) * side + down - Math.max(0, fling) * 8 - spinK * 7;
      const s = hemWeight(hemState(st, `bag${k}`, j, tx, ty), tx, ty, dt, j ? 58 : 50, { ratio: 0.5, leash: 9, give: 4 });
      return [s.x, s.y];
    });
    // (her far sleeve's underarm reaches her kimono's armpit, so swinging that arm forward never opens a notch there)
    const pit = k === 'F' ? des(apply(B.chest, [-13.8, -90.4])) : null;
    SLV[k] = { sh, el, wr, bag, pit, light: lightNow };
  }
  // her kimono
  const H = hemNow(st, B, Y, dt, fwdS, fr);
  const at = (bone, p) => des(apply(B[bone], p));
  const G = {
    nape: at('chest', [-4.6, -103.4]), sF: at('chest', [-12, -99.6]), sN: at('chest', [12.6, -99.6]),
    pF: at('chest', [-14.4, -89]), pN: at('chest', [14.8, -89]), wF: at('waistB', [-14.8, -76]), wN: at('waistB', [15.6, -76]),
    hF: at('torso', [-15.6, -62]), hN: at('torso', [16.4, -62]), hem: H.hem,
    front: [at('torso', [6 - 6 * fr, -68]), lerpP(H.hem[3], H.hem[4], 0.6 - 0.6 * fr)], light: lightNow,
  };
  const backOf = (hem) => hem.map(([x, y], i) => [x, y - (2.4 + Math.max(0, H.flare) * 6 + Math.max(0, Y.hemLift ?? 0) * 0.6) * Math.sin(Math.PI * (i / (HEM_N - 1))) - 0.6]);
  // her mist: pouring from under her hem, curling out behind her into a wisp (drifting on a phase of its own)
  st.mph = ((st.mph ?? 0) + dt * 1.6) % (TAU * 64);
  const mi = 1 + clamp(Y.mist ?? 0, 0, 2) * 0.5;
  const trail = clamp(-fwdS * 0.05, -6, 10);
  const h0 = H.hem[0];
  const ground = -1.4;
  const mistTail = [
    [h0[0] - 3 - trail * 0.4, h0[1] + 6 * mi],
    [h0[0] - 12 * mi - trail, h0[1] + 9 + Math.sin(st.mph) * 1.2],
    [h0[0] - 20 * mi - trail * 1.4, h0[1] + 6 + Math.sin(st.mph + 0.8) * 2],
    [h0[0] - 23 * mi - trail * 1.6, h0[1] + 1 + Math.sin(st.mph + 1.6) * 2.4],
    [h0[0] - 19 * mi - trail * 1.4, h0[1] - 1.6 + Math.sin(st.mph + 2.2) * 2],
  ].map(([x, y]) => [x, Math.min(y, ground)]);

  const hands = Y.hands ?? {};
  // (each of her parts named as it's drawn, for the smoothness probe (tools/jitter-probe.mjs))
  const zone = (n) => globalThis.__jit?.z?.(`(yk.${n})`);
  const one = (n, pc, Mx, xf) => shown(n) && (zone(n), put(ctx, pc, Mx, 'both', flash, xf));
  const farFront = f > 0.5;
  // her fan: in her near hand's fist, standing out of it on the thumb's side; shut, open, turned in her hand
  const fanAt = () => {
    const Mh = B.handN;
    const g = apply(Mh, [JD.wrN[0], JD.wrN[1] + 4]);
    return { p: g, ang: angOf(Mh) - 0.25 + (Y.fanRot ?? 0) };
  };
  const fan = () => {
    if (Y.fanDropped || !shown('fan') || hands.N === 'pinch' || hands.N === 'open') return;
    zone('fan');
    const { p, ang } = fanAt();
    const F = fanPainter(Y.fanOpen ?? 0);
    put(ctx, { live: F.P, path: F.path }, frameAt(p, ang), 'both', flash);
  };
  const arm = (k) => {
    if (!shown(`arm${k}`)) return;
    zone(`arm${k}`);
    const sl = sleevePainter(SLV[k]);
    const hand = handPiece(k, hands[k] ?? 'rest');
    // her sleeve and her kimono are one cloth at the shoulder: no outline along the seam (the Lamia queen's rule);
    // only round her outside and below the armpit, so the arm still reads against her front
    if (!noLines()) {
      ctx.save();
      const z = new Path2D();
      z.rect(-1e4, -1e4, 2e4, 2e4);
      (k === 'N' ? SEAM_ZONE : SEAM_ZONE_F).map((p) => apply(B.chest, p)).forEach(([px, py], i) => (i ? z.lineTo(px, py) : z.moveTo(px, py)));
      z.closePath();
      ctx.clip(z, 'evenodd');
      put(ctx, { live: sl.P, path: sl.path }, DESIGN, 'line', flash);
      ctx.restore();
      put(ctx, hand, B[`hand${k}`], 'line', flash);
    }
    put(ctx, { live: sl.P, path: sl.path }, DESIGN, 'fill', flash);
    if (k === 'N') fan();
    put(ctx, hand, B[`hand${k}`], 'fill', flash);
    // (her hairpin in her fingers, while she draws it out or slides it back)
    if (k === 'N' && (Y.pin ?? 0) > 0.5 && hands.N === 'pinch' && shown('pin')) {
      const Mh = B.handN;
      const g = apply(Mh, [JD.wrN[0] + 1.6, JD.wrN[1] + 6]);
      put(ctx, pinPiece(), frameAt(g, angOf(Mh) - 1.1), 'both', flash, { dx: -PIN_AT[0], dy: -PIN_AT[1] });
    }
  };
  ctx.save();
  ctx.globalAlpha = alpha;
  // her whole body squashed or stretched about her middle
  // (her squish kept small: a hint of give at the big beats, never a rubber squash; 2026-12-10, the player: "stop
  // over bouncy animating stuff, a bit is nice, but ur over doing it")
  const sq = clamp((Y.sq ?? 0) * 0.4, -0.05, 0.05);
  if (Math.abs(sq) > 0.002) {
    const gx = B.torso[4];
    const gy = B.torso[5];
    ctx.translate(gx, gy);
    ctx.scale(1 + sq * 0.6, 1 - sq);
    ctx.translate(-gx, -gy);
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
    }
    for (const [n, p] of Object.entries(SHOULDER_SEAM)) mark(`${n}N`, n === 'corner' ? 'chest' : 'armNu', p);
    for (const [n, p] of Object.entries(SHOULDER_SEAM_F)) mark(`${n}F`, 'chest', p);
    // (across each sleeve at the elbow: one cloth through it)
    for (const k of ['N', 'F']) {
      const el = JD[`el${k}`];
      mark(`elA${k}`, `arm${k}f`, [el[0] - 5.4, el[1]]);
      mark(`elB${k}`, `arm${k}f`, [el[0] + 5.4, el[1]]);
    }
    // (her kimono's waist, under the obi's edges: one garment across it)
    mark('waistF', 'waistB', [-13.6, -68]);
    mark('waistN', 'waistB', [14.4, -68]);
  }
  // her head's frame: its face units, the face's middle at HC
  const Hd = B.head;
  const HdF = [Hd[0] * HK, Hd[1] * HK, Hd[2] * HK, Hd[3] * HK, Hd[4] + Hd[0] * HC[0] + Hd[2] * HC[1], Hd[5] + Hd[1] * HC[0] + Hd[3] * HC[1]];
  // 1. behind her: her long hair, her obi's bow, her far arm
  one('hairBack', sheetPiece(), HdF, { about: SHEET_ROOT, rot: sheetR, shx: sheetS * 0.5 });
  one('bow', bowPiece(), B.waistB, { dx: -BOW_AT[0] * fr, about: BOW_AT, rot: bowR, sx: 1 - 0.3 * fr });
  if (!farFront) arm('F');
  // 2. her mist, the lining inside her hem when it lifts, her kimono
  if (shown('mist')) {
    zone('mist');
    const Mi = mistPainter(H.hem, mistTail, (m?.hp ?? 1) <= 0 ? 0.6 : 1);
    put(ctx, { live: Mi.P, path: Mi.path }, DESIGN, 'fill', flash);
  }
  zone('kimono');
  if (shown('lining') && (H.flare > 0.04 || (Y.hemLift ?? 0) > 0.2)) {
    const Ln = liningPainter(H.hem, backOf(H.hem));
    put(ctx, { live: Ln.P, path: Ln.path }, DESIGN, 'both', flash);
  }
  if (shown('kimono')) {
    const K = kimonoPainter(G);
    if (!noLines()) put(ctx, { live: K.P, path: K.path }, DESIGN, 'line', flash);
    // (her far sleeve's root, fill only, over the kimono's outline along her far shoulder: one cloth there)
    if (shown('armF') && !farFront) {
      ctx.save();
      const z = new Path2D();
      SEAM_ZONE_F.map((p) => apply(B.chest, p)).forEach(([px, py], i) => (i ? z.lineTo(px, py) : z.moveTo(px, py)));
      z.closePath();
      ctx.clip(z);
      const sl = sleevePainter(SLV.F);
      put(ctx, { live: sl.P, path: sl.path }, DESIGN, 'fill', flash);
      ctx.restore();
    }
    put(ctx, { live: K.P, path: K.path }, DESIGN, 'fill', flash);
  }
  // 3. her obi, her neck and collar
  one('obi', obiPiece(), B.waistB);
  one('neck', neckPiece(), B.neckB);
  one('collar', collarPiece(), B.chest, { dx: -COLLAR_OFF * fr });
  if (farFront) arm('F');
  // 4. her head: her braid (from behind her near ear, under her head; as she turns to face us it swings round behind her
  // neck to her middle, so the turn's mirror finds it there and nothing jumps), her face in its look, the far lock,
  // her brows, her crown and bangs, the near lock, hairpin
  one('braid', braidPiece(), HdF, { about: BRAID_ROOT, rot: braidR, dx: -21 * fr, dy: -4 * fr });
  one('head', skinPiece(), HdF);
  one('face', facePiece(face, FS.lid, FS.grow), HdF, { dx: -FACE_OFF * fr });
  // (her brows under her bangs, tucked half under their edge: never drawn over the hair)
  one('face', browPiece(face), HdF, { dx: -FACE_OFF * fr });
  one('lockF', lockPiece('F'), HdF, { about: LOCK_ROOT.F, rot: lockR.F });
  one('crown', crownPiece(), HdF);
  one('lockN', lockPiece('N'), HdF, { about: LOCK_ROOT.N, rot: lockR.N });
  if ((Y.pin ?? 0) < 0.5) {
    // (facing us, her pin's seen on top of her head, where it's pushed in)
    const pdx = -(PIN_AT[0] - 1) * fr;
    const pdy = -6 * fr;
    one('pin', pinPiece(), HdF, { dx: pdx, dy: pdy });
  }
  // 5. her near arm, her fan in its hand
  arm('N');
  // (dropped as she's beaten: her fan, shut, lying in the snow beside her)
  if (Y.fanDropped && shown('fan')) {
    const F = fanPainter(0);
    put(ctx, { live: F.P, path: F.path }, frameAt([9, -0.6], -0.1), 'both', flash);
  }
  ctx.restore();
  if (shown('fx')) {
    zone('fx');
    yukiFx(ctx, a, m, { body: apply(B.chest, [0, -86]), head: apply(HdF, [0, 0]), mouth: apply(HdF, [MOUTH_AT[0] - HC[0], MOUTH_AT[1] - HC[1]]), catchAt: apply(B.handN, JD.wrN) });
  }
}
// her near shoulder's seam (design units: the corner on her chest by her collar, the sleeve's top and armpit on her upper arm)
const SHOULDER_SEAM = { corner: [9.4, -101.4], top: [13.6, -104.2], pit: [12.2, -92] };
// (her far shoulder's seam: down the kimono's own edge from her collar to her armpit, where her far sleeve comes out
// from behind it)
const SHOULDER_SEAM_F = { corner: [-9.4, -101.6], mid: [-13.6, -98.4], pit: [-15.2, -91.4] };
// (where a sleeve's outline is left off: over her shoulder down to the armpit, kept a little in from her outer edge)
const SEAM_ZONE = [[6.6, -103.6], [13.4, -101.8], [16.8, -97.8], [18.2, -92.4], [17.8, -85.4], [8.6, -85.4]];
// (the far one down to her obi: that arm is behind her, so where it passes behind her kimono's edge it's one cloth)
const SEAM_ZONE_F = [[-6.6, -103.8], [-13.4, -102], [-18, -99], [-21.4, -94], [-21.4, -84], [-19, -78], [-8.6, -78]];
// (her features sit this far toward her near side, turned three-quarters; facing us they're centred on her face)
const FACE_OFF = 1.2;
const COLLAR_OFF = 1.8;
const R = yukiRig((ctx, a) => paintYuki(ctx, a), { moves: MOVES, act: yukiAct, solo: true });
// (the rig reads the monster through `a.m`)
const drawRig = R.rig.draw;
R.rig.draw = (ctx, m, a) => drawRig(ctx, m, Object.assign(a, { m }));
// Her part checks (tools/partcheck.html): each arm one shape with its hand, her kimono one shape; her far arm and her
// long hair behind her kimono; her neck under her collar and head.
const CHECKS = {
  under: [['armF', ['kimono']], ['hairBack', ['head', 'kimono']], ['neck', ['collar', 'head']], ['bow', ['kimono']]],
  oneOf: [['armN'], ['armF'], ['kimono']],
  visible: [['face', 0.9, 'calm'], ['obi', 0.9, 'calm']],
  poses: [
    { pose: { shN: -150, elN: 20, shF: 150, elF: -20 } },
    { pose: { shN: -90, elN: 10, shF: 90, elF: -10 } },
    { pose: { shN: -60, elN: -80, shF: 50, elF: -70 } },
  ],
  joins: [
    // (no line where her sleeve meets her kimono at the shoulder: one cloth, as the Lamia queen's)
    ['shoulder N', ['armN', 'kimono'], [['cornerN', 'topN', 'pitN']], 3, { seamless: true }],
    ['shoulder F', ['armF', 'kimono'], [['cornerF', 'midF', 'pitF']], 3, { seamless: true }],
    ['elbow N', ['armN'], [['shN', 'elN', 'wrN']], 3],
    ['elbow F', ['armF'], [['shF', 'elF', 'wrF']], 3],
  ],
  // (her kimono one garment from her collar to her hem; each sleeve one cloth through the elbow and from the kimono)
  garments: [
    ['kimono', [['waistF', 'waistN']]],
    ['armN', [['elAN', 'elBN']], { notch: false }],
    ['armF', [['elAF', 'elBF']], { notch: false }],
    [['armN', 'kimono'], [['cornerN', 'pitN']], { notch: false }],
    [['armF', 'kimono'], [['cornerF', 'pitF']], { notch: false }],
  ],
  // (her kimono and both sleeves one cloth in one light)
  cloth: [[['armN', 'armF', 'kimono']]],
  // (her lining shows only inside her hem)
  within: [['lining', ['kimono'], 2]],
};
export const YUKIONNA_ART = { pad: 16, walk: 8, idle: 8, attack: 5, stride: R.stride, atkMs: [110, 180, 340, 240], draw: R.still, rig: R.rig, noHop: true, ownFall: true, checks: CHECKS };
export const YUKIONNA_SIZE = { w: 30, h: Math.round(R.H * 1.1), speed: R.speed };
export const YUKIONNA_POOL = POOL;
