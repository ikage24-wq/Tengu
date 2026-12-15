// The Bedtime Bookworm's head, nightcap, glasses, book and colours (2026-12-15, a new monster for Rootwood Hollow's Root
// Gate, in the Lullaby Firefly's slot): painted with the bosses' fine painting kit (render/bossart/kit.js); its eyes
// offered as styles on a switch (EYE_STYLES) for the player to pick from.
// Who it is: Mother Alder can't sleep, so every night it reads to her. Chubby, pistachio green, in a starry nightcap and
// round gold glasses, a patchwork quilt over its back; it never looks up from its book, not even to walk.
// Design units: FK game px each, the head's middle at the origin, y down, turned three-quarters to the right (+x).
import { cr, poly, ribbon, swell, rgba, mixHex, lin, rad, ell, piece, drawPiece, clamp } from '../bossart/kit.js';
import { eyeGeom, irisAt } from '../bossart/face.js';

export const SIZE = 1;
export const HEAD_R = 8.3; // (its head's radius, px at SIZE 1, over 16 design units)
export const FK = (HEAD_R * SIZE) / 16;
export const LWD = 2 / FK;

export const T = {
  out: '#35503f',
  G: { hi: '#f4fbcf', lt: '#d9efa4', base: '#b4da80', sh: '#83bb70', deep: '#5d9866' },
  CREAM: { hi: '#fffef4', base: '#fdf5d2', sh: '#e2dca4' },
  CAP: { hi: '#c3b0f0', lt: '#a48be0', base: '#8168c8', sh: '#6049a0', deep: '#4a387e' },
  FLUFF: { hi: '#ffffff', base: '#fbf3ea', sh: '#d8c8dc', edge: '#7d6a9c' },
  GOLD: { hi: '#fff6c8', lt: '#ffe08a', base: '#f4bd4c', sh: '#c98a34', line: '#7c5430' },
  BOOK: { hi: '#ff9fa6', lt: '#ec6f80', base: '#cf4a63', sh: '#9c3150', line: '#5e2240' },
  PAGE: { hi: '#fffdf2', base: '#fbf0d4', sh: '#dcc9a0', ink: '#a88f74' },
  SOCK: { lt: '#ffc9c4', base: '#f59aa0', sh: '#cd6c80' },
  QUILT: ['#f7a8b4', '#8fb4ec', '#fbe7b0', '#b79be6', '#fff3e6', '#7fcfc0'],
  QLINE: '#57426a',
  BLUSH: '#ff8f8f',
  WHITE: '#fffefa',
  LASH: '#3c2c34',
  MOUTH: { line: '#5a3038', inside: '#9a4050', tongue: '#ff9ca4' },
};

export const EYE_STYLES = {
  A: { label: 'A  cocoa: warm brown, the lit page shining in them' },
  B: { label: 'B  drowsy: soft violet, a crescent moon in them' },
  C: { label: 'C  magnified: sea green, huge behind the lenses' },
};
export const EYE = { style: 'A' };
const IRIS = {
  A: { ring: '#3c1f1c', dk: '#5f3226', mid: '#8f5230', base: '#c98544', lt: '#ffd98c' },
  B: { ring: '#37235e', dk: '#523a8c', mid: '#7a5cc0', base: '#a98be6', lt: '#e6d4ff' },
  C: { ring: '#0f3f48', dk: '#17626a', mid: '#23928e', base: '#54c8ae', lt: '#c8f8d4' },
};
const STY = {
  A: { fam: 'round', k: [1, 1.04], ir: [0.6, 0.62], lid: 0.02, pupil: 0.42 },
  B: { fam: 'tareme', k: [1.12, 1.16], ir: [0.6, 0.6], lid: 0.06, pupil: 0.36 },
  C: { fam: 'round', k: [1.16, 1.14], ir: [0.72, 0.72], lid: -0.04, pupil: 0.56 },
};
// (near eye, far eye: the far one narrower, its head turned three-quarters)
const EYES = [{ x: 1.6, y: 0.6, w: 8.6, h: 10.8, o: -1 }, { x: 12, y: 0.6, w: 5.8, h: 10, o: 1 }];
export const LENSES = [{ x: 1.4, y: 1.2, rx: 6.9, ry: 7 }, { x: 12.3, y: 1.2, rx: 4.7, ry: 6.6 }];

function eye(P, clip, e, sp, far) {
  const S = STY[EYE.style] ?? STY.A;
  const IR = IRIS[EYE.style] ?? IRIS.A;
  const w = e.w * 0.5;
  const lw = far ? 1.3 : 1.5;
  if (sp.joy) return P.stroke(cr([[e.x - w, e.y + 2], [e.x - w * 0.5, e.y - 1], [e.x, e.y - 2], [e.x + w * 0.5, e.y - 1], [e.x + w, e.y + 2]], false, 5), T.LASH, lw, { clip });
  if (sp.tight) {
    const k = far ? -1 : 1;
    return P.stroke(cr([[e.x - w * 0.8 * k, e.y - 2.4], [e.x + w * 0.7 * k, e.y + 0.4], [e.x - w * 0.8 * k, e.y + 3]], false, 2), T.LASH, lw, { clip });
  }
  if ((sp.close ?? 0) > 0.9) {
    P.stroke(cr([[e.x - w, e.y + 0.8], [e.x - w * 0.5, e.y + 2.5], [e.x, e.y + 3.1], [e.x + w * 0.5, e.y + 2.5], [e.x + w, e.y + 0.8]], false, 5), T.LASH, lw, { clip });
    const q = e.x + e.o * w;
    return P.stroke([[q, e.y + 0.9], [q + e.o * 1.2, e.y + 0.4]], T.LASH, 1, { clip });
  }
  const g = eyeGeom(S.fam, e.x, e.y, e.w * S.k[0], e.h * S.k[1], e.o, { lid: clamp(S.lid + (sp.lid ?? 0), -0.05, 0.9), bot: sp.bot ?? 0 });
  const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
  const W = [clip, open];
  P.detail(open, lin(0, e.y - e.h / 2, 0, e.y + e.h / 2, [[0, mixHex(T.WHITE, '#b8c4a8', 0.6)], [0.5, T.WHITE]]), { clip });
  // (both irises the same way and the same height; the far one as narrow as its eye)
  const ia = irisAt(g, { look: (sp.look ?? [0, 0]).map((v, i) => v * (i ? 0.2 : 0.22)), ik: sp.ik ?? 1 }, { r: S.ir.map((v, i) => v * (i ? 0.92 : 1)), drop: 0.04 });
  const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
  const WI = [...W, iris];
  P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.42, IR.mid], [0.78, IR.base], [1, IR.lt]]), { clip: W });
  P.detail(ell(ia.x, ia.y + ia.ry * 0.6, ia.rx * 0.72, ia.ry * 0.32), rgba(IR.lt, 0.7), { clip: WI, blur: 0.7 });
  P.detail(ell(ia.x, ia.y, ia.rx * S.pupil, ia.ry * S.pupil), rgba(IR.ring, 0.94), { clip: WI, blur: 0.3 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: IR.ring, slw: 0.7 });
  P.detail(poly(ribbon(g.top, () => e.h * 0.18, { n: 1 })), rgba(IR.ring, 0.32), { clip: W, blur: 0.6 });
  const gx = ia.x + ia.rx * 0.24;
  const gy = ia.y - ia.ry * 0.36;
  if (EYE.style === 'A') {
    // (the open page's light: two little leaves, a seam between them)
    const r = ia.rx * 0.44;
    const h = ia.ry * 0.25;
    P.detail(poly([[gx - r, gy - h], [gx - r * 0.08, gy - h * 0.5], [gx - r * 0.08, gy + h * 1.2], [gx - r, gy + h * 0.7]]), '#ffffff', { clip: W });
    P.detail(poly([[gx + r, gy - h], [gx + r * 0.1, gy - h * 0.5], [gx + r * 0.1, gy + h * 1.2], [gx + r, gy + h * 0.7]]), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.38, ia.y + ia.ry * 0.44, ia.rx * 0.17, ia.rx * 0.17), rgba('#ffffff', 0.9), { clip: W });
  } else if (EYE.style === 'B') {
    const r = ia.ry * 0.34;
    const m = new Path2D();
    m.arc(gx, gy, r, 0.5, Math.PI * 1.62);
    m.quadraticCurveTo(gx - r * 0.35, gy - r * 0.1, gx + r * 0.88, gy + r * 0.48);
    m.closePath();
    P.detail(m, '#fffbe4', { clip: W });
    P.detail(ell(ia.x + ia.rx * 0.36, ia.y + ia.ry * 0.36, ia.rx * 0.13, ia.rx * 0.13), '#ffffff', { clip: W });
  } else {
    P.detail(ell(gx, gy, ia.rx * 0.34, ia.ry * 0.26, -0.3), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.42, ia.y + ia.ry * 0.4, ia.rx * 0.2, ia.rx * 0.2), rgba('#ffffff', 0.92), { clip: W });
    P.detail(ell(ia.x + ia.rx * 0.3, ia.y + ia.ry * 0.56, ia.rx * 0.1, ia.rx * 0.1), rgba('#ffffff', 0.9), { clip: W });
  }
  const N = g.top.length;
  P.detail(poly(ribbon(g.top, (u) => (far ? 0.8 : 0.9) + u * 0.8, { n: 3, caps: false })), T.LASH);
  const b = g.top[N - 1];
  P.detail(poly(ribbon([b, [b[0] + e.o * 1.1, b[1] - 0.6], [b[0] + e.o * 1.9, b[1] - 1.5]], (u) => 1.1 * (1 - u) + 0.06, { n: 5, caps: false })), T.LASH);
}

// Its expressions: the eyes; the brows (their lift, their tilt: + worried); the mouth; blush.
const EXPR = {
  // reading: its eyes hop along the line, then back to the start of the next
  read0: { eye: { look: [-0.35, 0.62], lid: 0.1 }, mouth: 'smile', blush: 0.8 },
  read1: { eye: { look: [0.15, 0.62], lid: 0.1 }, mouth: 'smile', blush: 0.8 },
  read2: { eye: { look: [0.65, 0.62], lid: 0.1 }, mouth: 'smile', blush: 0.8 },
  calm: { eye: { look: [0.15, 0.05] }, mouth: 'smile', blush: 0.8 },
  blink: { eye: { close: 1 }, mouth: 'smile', blush: 0.8 },
  happy: { eye: { joy: 1 }, mouth: 'open', brow: [0.6, 0.2], blush: 1.3 },
  // the best bit of the story
  wow: { eye: { look: [0.15, 0.4], lid: -0.06, ik: 0.9 }, mouth: 'oh', brow: [1.6, 0.4], blush: 1.1 },
  // over the top of its glasses
  over: { eye: { look: [0.2, 0.75], lid: 0.2 }, mouth: 'pout', brow: [1.4, 0.2], blush: 0.8 },
  half: { eye: { look: [0.1, 0.5], lid: 0.42 }, mouth: 'smile', blush: 0.8 },
  yawn: { eye: { close: 1 }, mouth: 'yawn', brow: [1.2, 0.8], blush: 1 },
  set: { eye: { look: [0.5, 0], lid: 0.06 }, mouth: 'pout', brow: [-0.4, -0.7], blush: 0.6 },
  ouch: { eye: { tight: 1 }, mouth: 'wobble', brow: [0.4, 1], blush: 0.9 },
};
export const FACES = Object.keys(EXPR);
export const SHUT = ['blink', 'happy', 'yawn', 'ouch'];

// Its head: a soft round, a little fuller at the cheeks.
const SKIN = cr([[15.6, 0.6], [13.4, -8.4], [6.4, -14.6], [-2.6, -15.6], [-11, -11.4], [-15.8, -3], [-15.2, 6], [-9.8, 12.4], [-1, 15], [8, 14], [14.2, 8.8]], true, 6);
const MOUTH_AT = [7.4, 10.4];
function mouth(P, clip, kind) {
  const [x, y] = MOUTH_AT;
  const { line, inside, tongue } = T.MOUTH;
  if (kind === 'smile') return P.stroke(cr([[x - 2.2, y - 0.2], [x - 0.8, y + 0.9], [x + 0.8, y + 0.9], [x + 2, y - 0.2]], false, 5), line, 1.05, { clip });
  if (kind === 'pout') return P.stroke(cr([[x - 1.8, y + 0.8], [x, y - 0.1], [x + 1.7, y + 0.8]], false, 5), line, 1.05, { clip });
  if (kind === 'wobble') return P.stroke(cr([[x - 2.4, y + 0.5], [x - 1.2, y - 0.4], [x, y + 0.6], [x + 1.1, y - 0.4], [x + 2.2, y + 0.5]], false, 5), line, 1.05, { clip });
  const o = kind === 'open' ? poly(cr([[x - 2.6, y - 0.8], [x, y - 0.4], [x + 2.3, y - 0.8], [x + 1.6, y + 1.8], [x - 0.1, y + 2.8], [x - 1.8, y + 1.8]], true, 5)) : kind === 'yawn' ? ell(x - 0.2, y + 0.8, 2.3, 3) : ell(x, y + 0.4, 1.3, 1.6);
  P.detail(o, inside, { clip, stroke: line, slw: 0.9 });
  if (kind !== 'oh') P.detail(ell(x - 0.1, y + (kind === 'yawn' ? 3 : 2.5), 1.6, 1.2), tongue, { clip: [clip, o] });
}
export function headPiece(name = 'calm') {
  const ex = EXPR[name] ?? EXPR.calm;
  return piece(`bkw:head:${EYE.style}:${name}`, [-20, -20, 21, 20], (P) => {
    const { G } = T;
    const face = poly(SKIN);
    P.add(face, lin(0, -16, 0, 15, [[0, G.lt], [0.5, G.base], [1, mixHex(G.base, G.sh, 0.7)]]));
    P.band(face, cr([[-11, -12], [-15, -2], [-13, 8], [-3, 14.6], [7, 14]], false, 5), swell(5.6, 1), rgba(G.sh, 0.75), { blur: 2.2 });
    // (a paler face, like a soft mask)
    P.detail(ell(7, 3.4, 11.4, 10.4, 0.05), rad(7, 3, 11.4, [[0, rgba(T.CREAM.base, 0.95)], [0.62, rgba(T.CREAM.base, 0.7)], [1, rgba(T.CREAM.base, 0)]]), { clip: face });
    for (const [x, y, rx] of [[-3.6, 8.6, 3], [13.4, 7.8, 2]]) P.detail(ell(x, y, rx, 1.8, 0.1), rgba(T.BLUSH, 0.62 * (ex.blush ?? 0.8)), { clip: face, blur: 0.9 });
    eye(P, face, EYES[1], ex.eye ?? {}, true);
    eye(P, face, EYES[0], ex.eye ?? {}, false);
    mouth(P, face, ex.mouth ?? 'smile');
    const [up, tilt] = ex.brow ?? [0, 0];
    P.stroke(cr([[-2.6, -7.4 - up + tilt], [0.6, -8.6 - up], [4, -7.8 - up - tilt]], false, 4), G.deep, 1.3, { clip: face });
    P.stroke(cr([[10, -7.6 - up - tilt], [12, -8.2 - up], [13.8, -7 - up + tilt]], false, 4), G.deep, 1.2, { clip: face });
  }, { out: T.out, lw: LWD });
}

// Its glasses: round and gold, a size too big (their own piece, so they can slip down).
function glassesPiece() {
  return piece('bkw:glasses', [-16, -9, 20, 11], (P) => {
    const { GOLD } = T;
    const wire = (pts, w) => {
      P.stroke(pts, GOLD.line, w + 0.9);
      P.stroke(pts, GOLD.base, w);
    };
    wire(cr([[-5.6, -0.2], [-9.6, -0.8], [-13.4, 0.6]], false, 5), 1.1);
    for (const l of LENSES) {
      const g = ell(l.x, l.y, l.rx, l.ry);
      P.detail(g, lin(l.x - l.rx, l.y - l.ry, l.x + l.rx, l.y + l.ry, [[0, 'rgba(255,255,255,0.42)'], [0.4, 'rgba(255,255,255,0.05)'], [1, 'rgba(255,246,200,0.2)']]));
      P.stroke(cr([[l.x - l.rx * 0.74, l.y - l.ry * 0.2], [l.x - l.rx * 0.5, l.y - l.ry * 0.62], [l.x - l.rx * 0.12, l.y - l.ry * 0.8]], false, 5), 'rgba(255,255,255,0.85)', 0.9);
    }
    wire(cr([[8.1, 0.4], [8.5, -0.8], [7.9, 0.4]], false, 3), 1.2);
    for (const l of LENSES) {
      const ring = cr([...Array(12)].map((_, i) => [l.x + Math.cos((i / 12) * 6.2832) * l.rx, l.y + Math.sin((i / 12) * 6.2832) * l.ry]), true, 4);
      ring.push(ring[0]);
      wire(ring, 1.35);
      P.stroke(cr([[l.x - l.rx * 0.86, l.y - l.ry * 0.5], [l.x - l.rx * 0.5, l.y - l.ry * 0.87], [l.x, l.y - l.ry]], false, 5), GOLD.hi, 0.7);
    }
  }, { out: T.out, lw: LWD });
}

// The nightcap's fluffy brim, round its brow (the cap itself is live: base.js).
function brimPiece() {
  return piece('bkw:brim', [-21, -23, 20, 0], (P) => {
    const { FLUFF } = T;
    // (puffs along the curve of its brow, one soft edge)
    const line = cr([[-15.6, -4.6], [-12.4, -10.6], [-6, -13.8], [1.4, -14.2], [8.2, -11.8], [12.4, -7.8]], false, 8);
    const pts = [];
    const K = 7;
    for (let i = 0; i < K; i++) {
      const p = line[Math.round((i / (K - 1)) * (line.length - 1))];
      pts.push([p[0], p[1], i === 0 || i === K - 1 ? 2.9 : 3.5]);
    }
    const fluff = lin(0, -18, 0, -3, [[0, FLUFF.hi], [0.55, FLUFF.base], [1, FLUFF.sh]]);
    for (const [x, y, r] of pts) P.detail(ell(x, y, r, r), FLUFF.sh, { stroke: FLUFF.edge, slw: 2.2 });
    P.add(poly(ribbon(line, () => 5.4, { n: 1 })), fluff);
    for (const [x, y, r] of pts) P.add(ell(x, y, r, r), fluff);
    for (const [x, y, r] of pts) P.stroke(cr([[x - r * 0.5, y + r * 0.5], [x + r * 0.2, y + r * 0.62], [x + r * 0.62, y + r * 0.1]], false, 4), rgba(FLUFF.sh, 0.9), 0.8);
  }, { out: T.out, lw: LWD });
}
function pomPiece() {
  return piece('bkw:pom', [-8, -8, 8, 8], (P) => {
    const { FLUFF } = T;
    const all = new Path2D();
    for (let i = 0; i < 7; i++) all.addPath(ell(Math.cos((i / 7) * 6.2832) * 2.9, Math.sin((i / 7) * 6.2832) * 2.9, 2.3, 2.3));
    P.detail(all, FLUFF.sh, { stroke: FLUFF.edge, slw: 2.2 });
    all.addPath(ell(0, 0, 3.4, 3.4));
    P.add(all, rad(-1.4, -1.8, 7, [[0, FLUFF.hi], [0.6, FLUFF.base], [1, FLUFF.sh]]));
  }, { out: T.out, lw: LWD });
}
const at = (ctx, x, y, r, k, pc, mode, flash) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  ctx.scale(k, k);
  drawPiece(ctx, pc, mode, flash);
  ctx.restore();
};
export const drawFace = (ctx, mode, flash, face) => at(ctx, 0, 0, 0, FK, headPiece(face), mode, flash);
export const drawBrim = (ctx, mode, flash) => at(ctx, 0, 0, 0, FK, brimPiece(), mode, flash);
export const drawPom = (ctx, mode, flash, x, y, r) => at(ctx, x, y, r, FK, pomPiece(), mode, flash);
// (`slip`: how far down its nose they have slid, units)
export const drawGlasses = (ctx, mode, flash, slip = 0) => mode === 'fill' && at(ctx, slip * 0.35 * FK, slip * FK, slip * 0.012, FK, glassesPiece(), mode, flash);

// ---------- The book, open in its hands: its covers to us, its pages to the reader ----------
// (its own frame: the foot of the spine; BK game px a unit)
export const BK = 0.52 * SIZE;
function bookPiece() {
  return piece('bkw:book', [-16, -24, 15, 7], (P) => {
    const { BOOK, PAGE, GOLD } = T;
    const pages = poly(cr([[-11.4, -18.6], [-6, -19.6], [0, -17.2], [6, -19.8], [10.6, -19], [10.6, -4], [0, -2], [-11.4, -4]], true, 3));
    P.add(pages, lin(0, -20, 0, -15, [[0, PAGE.hi], [1, PAGE.sh]]));
    P.stroke(cr([[-10.6, -17.8], [-5.8, -18.6], [0, -16.2], [5.8, -18.8], [10, -18.1]], false, 5), PAGE.ink, 0.5, { clip: pages });
    const near = poly([[-12.6, -17], [0, -15], [0, 1.2], [-12.6, -0.8]]);
    const far = poly([[0, -15], [11.6, -17.4], [11.6, -1.2], [0, 1.2]]);
    P.add(near, lin(-12, 0, 0, 0, [[0, BOOK.lt], [0.8, BOOK.base], [1, BOOK.sh]]));
    P.add(far, lin(0, 0, 12, 0, [[0, BOOK.sh], [0.2, BOOK.base], [1, mixHex(BOOK.base, BOOK.lt, 0.6)]]));
    const spine = poly([[-1.3, -15.4], [1.3, -15.4], [1.3, 1.2], [-1.3, 1.2]]);
    P.detail(spine, lin(-1.3, 0, 1.3, 0, [[0, BOOK.sh], [0.45, BOOK.base], [1, BOOK.sh]]));
    for (const y of [-12.4, -2.4]) P.stroke([[-1.3, y], [1.3, y]], GOLD.base, 1);
    // (a gold line round each cover, a moon on one, three stars on the other)
    P.stroke([[-11, -15], [-2.6, -13.7], [-2.6, -1], [-11, -2.3], [-11, -15]], rgba(GOLD.lt, 0.85), 0.6);
    P.stroke([[2.6, -13.7], [10.2, -15.3], [10.2, -2.6], [2.6, -1], [2.6, -13.7]], rgba(GOLD.lt, 0.85), 0.6);
    const moon = new Path2D();
    moon.arc(-6.8, -7.8, 3, 0.9, Math.PI * 1.8);
    moon.quadraticCurveTo(-8, -8.2, -5, -5.5);
    moon.closePath();
    P.detail(moon, GOLD.lt);
    for (const [x, y, r] of [[5, -9.8, 1.5], [8, -6.8, 1.1], [5.2, -4.8, 0.9]]) {
      P.detail(poly(cr([...Array(8)].map((_, i) => [x + Math.cos((i * Math.PI) / 4) * r * (i % 2 ? 0.45 : 1), y + Math.sin((i * Math.PI) / 4) * r * (i % 2 ? 0.45 : 1)]), true, 3)), GOLD.lt);
    }
    P.stroke([[-12, -16.2], [-0.6, -14.4]], rgba(BOOK.hi, 0.9), 0.7);
    P.stroke([[0.8, -14.5], [11, -16.6]], rgba(BOOK.hi, 0.7), 0.7);
  }, { out: '#4a2238', lw: 1.5 / BK });
}
// `turn`: a page on its way over, 0..1 (its free edge sweeping across above the covers), or -1.
// `open`: 1 as it's read, more flung wide, 0.3 clapped shut on its spine.
export function drawBook(ctx, mode, flash, turn = -1, open = 1) {
  ctx.save();
  ctx.scale(BK * open, BK);
  if (mode === 'fill') {
    if (turn >= 0 && turn <= 1) {
      const q = Math.PI * (1 - turn);
      const x = Math.cos(q) * 10.8;
      const y = -18 - Math.sin(q) * 11;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.quadraticCurveTo(x * 0.3, y * 0.5 - 12, x, y - 1.4);
      ctx.lineTo(x * 0.98, y + 8);
      ctx.quadraticCurveTo(x * 0.3, y * 0.5 - 6, 0, -11);
      ctx.closePath();
      ctx.lineWidth = 1.5 / BK;
      ctx.strokeStyle = '#a5785e';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.fillStyle = turn < 0.5 ? T.PAGE.base : T.PAGE.hi;
      ctx.fill();
    }
    drawPiece(ctx, bookPiece(), 'line', flash);
  }
  drawPiece(ctx, bookPiece(), mode, flash);
  ctx.restore();
}

// ---------- Its body: soft rounds, cream underneath; `r` px ----------
export function drawSeg(ctx, mode, flash, k, x, y, tan, r) {
  const pc = piece(`bkw:seg:${k}:${r.toFixed(2)}`, [-20, -20, 20, 20], (P) => {
    const { G, CREAM } = T;
    const c = ell(0, 0, 16, 16);
    const b = k % 2 ? mixHex(G.base, G.lt, 0.4) : G.base;
    P.add(c, lin(0, -16, 0, 16, [[0, mixHex(b, G.lt, 0.7)], [0.45, b], [1, G.sh]]));
    P.detail(ell(1, 13, 12, 8), rgba(CREAM.base, 0.85), { clip: c, blur: 2.4 });
    P.detail(ell(-3, -9, 7, 3.6, -0.3), rgba(G.hi, 0.75), { clip: c, blur: 1.8 });
  }, { out: T.out, lw: (2 * 16) / r });
  at(ctx, x, y, tan, r / 16, pc, mode, flash);
}

// The letters that come loose from the story: drawn as little gold strokes, `i` which one.
const GLYPHS = [
  [[[-2, -2.4], [2, -2.4], [-2, 2.4], [2, 2.4]]],
  [[[-2.2, 2.6], [0, -2.8], [2.2, 2.6]], [[-1.2, 0.9], [1.2, 0.9]]],
  [cr([[1.9, -1.9], [0, -2.8], [-1.9, -1.2], [-1.9, 1.2], [0, 2.8], [1.9, 1.9]], false, 5)],
  [[[-1.6, -2.7], [-1.6, 2.7]], cr([[-1.6, -2.7], [1, -2.2], [1, -0.5], [-1.4, 0]], false, 5), cr([[-1.4, 0], [1.7, 0.5], [1.5, 2.3], [-1.6, 2.7]], false, 5)],
];
export function drawLetter(ctx, i, x, y, s, rot, al) {
  if (al <= 0.02) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  const g = i % GLYPHS.length;
  drawPiece(ctx, piece(`bkw:letter:${g}`, [-6, -6, 6, 6], (P) => {
    for (const [w, c] of [[3.2, '#8a5a2e'], [1.7, '#ffe48e']]) for (const l of GLYPHS[g]) P.stroke(l, c, w);
  }), 'fill');
  ctx.restore();
}
