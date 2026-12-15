// The Comet Foal's head (2026-12-15, a new monster for Moonlit Ridge in the Meteor Maiden's slot): painted with the
// bosses' fine painting kit (render/bossart/kit.js); its eye offered as styles on a switch (EYE_STYLES) for the player
// to pick from, drawn from this real head by the studio's `styles` sheet.
// Who she is: a piece of the fallen star that woke up as a newborn foal, all wobbly legs, with a comet's tail for a mane.
// She wants to go home, so she keeps looking up. A warm buttery coat, a soft peach muzzle, a star on her forehead.
// Its design units: 1 unit = FK game px; the skull's middle at the origin, y down, facing right (+x); one light from the
// upper right. The rig draws it in its head frame (base.js drawHead); the forelock is the rig's own (it floats).
import { cr, poly, ribbon, swell, rgba, mixHex, lin, ell, piece, drawPiece, clamp, TAU } from '../bossart/kit.js';
import { eyeGeom, irisAt } from '../bossart/face.js';

// How big she is drawn, against the foal base (base.js takes it as her scale).
export const SIZE = 0.86;
// (her skull's radius in base units, over 16 design units)
const SKULL = 8.2;
export const FK = (SKULL * SIZE) / 16;
const U = 16 / SKULL;
const LWD = 2 / FK;
// Her skull, cheek, muzzle and nose end, in base units (base.js FOAL.head reads these).
export const HEAD = [[0, 0, 8.2, 7.6, 0], [6.4, 3.4, 4.9, 3.7, 0.42], [8.8, 5, 2.9, 2.7, 0], [1.8, 3.8, 6, 4.2, 0.25]];

export const T = {
  out: '#8a6272',
  F: { hi: '#fffdf4', lt: '#fff6e0', base: '#fdeac6', sh1: '#f8d9aa', sh2: '#efc494', deep: '#d89f78' },
  M: { hi: '#fff4ea', base: '#ffdcc4', sh: '#f4bd9f' },
  NOSE: '#b8735f',
  MO: { line: '#8e5248', inside: '#8a3e4a', tongue: '#f59aa0' },
  BLUSH: '#ff9488',
  STAR: { hi: '#ffffff', base: '#ffe08a', edge: '#f2a860' },
  WHITE: '#fffaf6',
  LASH: '#4a2c40',
};

export const EYE_STYLES = {
  A: { label: 'A  night sky: deep blue-violet, a star for a glint' },
  B: { label: 'B  just woke up: warm amber, sleepy lids, long lashes' },
  C: { label: 'C  wonder: nearly all iris, violet melting into gold, tiny stars in it' },
};
export const EYE = { style: 'A' };

const IRIS = {
  A: { ring: '#1c1740', dk: '#252058', mid: '#3a3688', base: '#5c62c4', lt: '#a8c4ff' },
  B: { ring: '#54300f', dk: '#7c4814', mid: '#b46c1e', base: '#e09a3c', lt: '#ffdf94' },
  C: { ring: '#261640', dk: '#38205e', mid: '#643a8a', base: '#c0708c', lt: '#ffd07a' },
};
const STY = {
  A: { k: [1, 1.02], ir: [0.6, 0.62], lid: 0, lash: 1, pupil: 0.42, roll: 0.6 },
  B: { k: [1.04, 0.98], ir: [0.54, 0.58], lid: 0.28, lash: 1.4, pupil: 0.46, roll: 0.6 },
  C: { k: [1.06, 1.06], ir: [0.86, 0.86], lid: 0, lash: 1, pupil: 0, roll: 0.22 },
};

// A soft star, its points rounded: for her forehead and the glints.
export function softStar(x, y, r, n = 5, inner = 0.52, turn = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const q = turn + (i * Math.PI) / n;
    const k = i % 2 ? inner : 1;
    pts.push([x + Math.cos(q) * r * k, y + Math.sin(q) * r * k]);
  }
  // (its corners rounded: from the middle of each side to the next, bending at the corner)
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const N = pts.length;
  const out = [];
  for (let i = 0; i < N; i++) {
    const a = m(pts[(i - 1 + N) % N], pts[i]);
    const b = m(pts[i], pts[(i + 1) % N]);
    for (let j = 0; j < 4; j++) {
      const u = j / 4;
      out.push([0, 1].map((d) => (1 - u) ** 2 * a[d] + 2 * u * (1 - u) * pts[i][d] + u * u * b[d]));
    }
  }
  return poly(out);
}

const ELL = HEAD.map(([x, y, rx, ry, r]) => [x * U, y * U, rx * U, ry * U, r]);
const inside = (px, py) => ELL.some(([x, y, rx, ry, r]) => {
  const c = Math.cos(-r);
  const s = Math.sin(-r);
  const u = ((px - x) * c - (py - y) * s) / rx;
  const v = ((px - x) * s + (py - y) * c) / ry;
  return u * u + v * v <= 1;
});
const HC = [6, 3];
const OUTLINE = Array.from({ length: 64 }, (_, i) => {
  const th = (i / 64) * TAU;
  let r = 44;
  while (r > 0 && !inside(HC[0] + Math.cos(th) * r, HC[1] + Math.sin(th) * r)) r -= 0.1;
  return [HC[0] + Math.cos(th) * r, HC[1] + Math.sin(th) * r];
});

const EYE_AT = { x: 5.4, y: 0.4, w: 11.4, h: 12.8, o: -1 };

function eye(P, clip, sp) {
  const e = EYE_AT;
  const S = STY[EYE.style] ?? STY.A;
  const IR = IRIS[EYE.style] ?? IRIS.A;
  const g = eyeGeom('round', e.x, e.y, e.w * S.k[0], e.h * S.k[1], e.o, { lid: clamp(S.lid + (sp.lid ?? 0), 0, 0.95), close: sp.close ?? 0, bot: sp.bot ?? 0 });
  if (sp.joy) {
    // (shut with joy: an arch, the corners down)
    const w = e.w * 0.46;
    P.stroke(cr([[e.x - w, e.y + 2.6], [e.x - w * 0.55, e.y - 1.2], [e.x, e.y - 2.5], [e.x + w * 0.55, e.y - 1.2], [e.x + w, e.y + 2.6]], false, 5), T.LASH, 1.6, { clip });
    P.stroke([[e.x - w, e.y + 2.6], [e.x - w - 1.8, e.y + 2.2]], T.LASH, 0.9);
    return;
  }
  if ((sp.close ?? 0) > 0.9) {
    P.stroke(cr(g.top, false, 4), T.LASH, 1.5, { clip });
    const b = g.top[g.top.length - 1];
    P.stroke([b, [b[0] + e.o * 1.8, b[1] + 0.4]], T.LASH, 0.9);
    return;
  }
  const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
  const W = [clip, open];
  P.detail(open, lin(0, e.y - e.h / 2, 0, e.y + e.h / 2, [[0, mixHex(T.WHITE, '#e6ccd0', 0.6)], [1, T.WHITE]]), { clip });
  // (how far the iris travels: a big iris only a little, or the white shows all round it)
  const ia = irisAt(g, { look: (sp.look ?? [0, 0]).map((v) => v * S.roll) }, { r: S.ir, drop: 0.04 });
  const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
  const WI = [...W, iris];
  P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.4, IR.mid], [0.76, IR.base], [1, IR.lt]]), { clip: W });
  P.detail(ell(ia.x, ia.y + ia.ry * 0.56, ia.rx * 0.74, ia.ry * 0.36), rgba(IR.lt, 0.6), { clip: WI, blur: 0.8 });
  if (S.pupil) P.detail(ell(ia.x, ia.y, ia.rx * S.pupil, ia.ry * S.pupil), rgba(IR.ring, 0.85), { clip: WI, blur: 0.4 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: IR.ring, slw: 0.7 });
  P.detail(poly(ribbon(g.top, () => e.h * 0.24, { n: 1 })), rgba(IR.ring, 0.3), { clip: W, blur: 0.7 });
  const gx = ia.x + ia.rx * 0.3;
  const gy = ia.y - ia.ry * 0.36;
  if (EYE.style === 'A') {
    P.detail(softStar(gx, gy, ia.rx * 0.46), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.36, ia.y + ia.ry * 0.44, ia.rx * 0.15, ia.rx * 0.15), rgba('#ffffff', 0.92), { clip: W });
  } else if (EYE.style === 'B') {
    P.detail(ell(gx, gy + ia.ry * 0.16, ia.rx * 0.26, ia.ry * 0.2, -0.3), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.34, ia.y + ia.ry * 0.44, ia.rx * 0.13, ia.rx * 0.13), rgba('#ffffff', 0.85), { clip: W });
  } else {
    P.detail(ell(gx, gy, ia.rx * 0.32, ia.ry * 0.27, -0.4), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.42, ia.y + ia.ry * 0.3, ia.rx * 0.13, ia.rx * 0.13), rgba('#ffffff', 0.95), { clip: W });
    for (const [u, v, r] of [[-0.3, -0.42, 0.15], [0.36, 0.34, 0.15], [-0.06, 0.62, 0.11]]) P.detail(softStar(ia.x + ia.rx * u, ia.y + ia.ry * v, ia.rx * r, 4, 0.42), rgba('#fff3c4', 0.95), { clip: WI });
  }
  // the lid, thicker at the outer (back) corner, and her lashes
  const N = g.top.length;
  P.detail(poly(ribbon(g.top, (u) => (0.6 + u * 0.8) * S.lash, { n: 3, caps: false })), T.LASH);
  for (let i = 0; i < (S.lash > 1.2 ? 3 : 2); i++) {
    const b = g.top[Math.max(0, N - 1 - i * 2)];
    P.detail(poly(ribbon([b, [b[0] + e.o * (1.5 + i * 0.1), b[1] - 0.7 - i * 0.5], [b[0] + e.o * (2.6 - i * 0.3), b[1] - 0.8 - i * 1.1]], (u) => 1.15 * (1 - u) + 0.05, { n: 5, caps: false })), T.LASH);
  }
}

const MOUTH_AT = [17.6, 14.2];
function mouthOf(P, clip, kind) {
  const [x, y] = MOUTH_AT;
  const { MO } = T;
  const ln = (pts) => P.stroke(cr(pts, false, 4), MO.line, 0.9, { clip });
  if (kind === 'smile') ln([[x + 2.4, y - 1.6], [x + 0.6, y + 0.2], [x - 2, y + 0.2], [x - 3.8, y - 1.6]]);
  else if (kind === 'grin') {
    // a big open smile: straight across the top, round below
    const m = poly(cr([[x + 2.6, y - 2], [x - 0.6, y - 1.2], [x - 4.2, y - 2], [x - 3.2, y + 1], [x - 0.8, y + 2.1], [x + 1.8, y + 0.8]], true, 4));
    P.detail(m, MO.inside, { clip });
    P.detail(ell(x - 0.8, y + 1.5, 1.9, 1.1), rgba(MO.tongue, 0.95), { clip: [clip, m] });
    P.detail(m, 'rgba(0,0,0,0)', { clip, stroke: MO.line, slw: 0.6 });
  } else if (kind === 'set') ln([[x + 2.2, y - 0.8], [x, y - 1.1], [x - 2.4, y - 0.2]]);
  else if (kind === 'wobble') ln([[x + 2.2, y - 0.8], [x + 0.9, y - 0.1], [x - 0.5, y - 0.9], [x - 1.8, y - 0.1], [x - 3, y - 0.8]]);
  else {
    const big = kind === 'open' ? 1.3 : 1;
    const m = ell(x - 0.8, y - 0.4, 2 * big, 2.1 * big);
    P.detail(m, MO.inside, { clip });
    P.detail(ell(x - 0.8, y + 0.6 * big, 1.4 * big, 0.9 * big), rgba(MO.tongue, 0.9), { clip: [clip, m] });
    P.detail(m, 'rgba(0,0,0,0)', { clip, stroke: MO.line, slw: 0.55 });
  }
}

// Her expressions: the eye (look, lid, close); the brow (its tilt: + worried, - set); the mouth; blush.
const EXPR = {
  calm: { eye: { look: [0.15, 0] }, mouth: 'smile', blush: 0.8 },
  blink: { eye: { close: 1 }, mouth: 'smile', blush: 0.8 },
  // looking up at the sky she fell from
  up: { eye: { look: [0.4, -0.75] }, brow: 0.6, mouth: 'o', blush: 0.8 },
  happy: { eye: { joy: 1 }, mouth: 'grin', blush: 1.3 },
  brave: { eye: { look: [0.55, 0], lid: 0.14 }, brow: -1, mouth: 'set', blush: 0.7 },
  wobble: { eye: { look: [0.3, 0.35], lid: 0.14 }, brow: 1, mouth: 'wobble', blush: 0.7 },
  oops: { eye: { look: [-0.2, 0] }, brow: 1, mouth: 'o', blush: 1.2 },
  ouch: { eye: { close: 1 }, brow: 1, mouth: 'o', blush: 0.9 },
  // a sneeze coming: "ah... ah..."
  ah: { eye: { look: [0.3, -0.5], lid: 0.34 }, brow: 1, mouth: 'open', blush: 1 },
  // looking down, at her knee or her nose
  down: { eye: { look: [0.5, 0.35], lid: 0.3 }, brow: 0.7, mouth: 'wobble', blush: 0.9 },
};
export const FACES = Object.keys(EXPR);

export function headPiece(name = 'calm') {
  const ex = EXPR[name] ?? EXPR.calm;
  return piece(`cf:head:${EYE.style}:${name}`, [-22, -22, 32, 26], (P) => {
    const { F, M, STAR } = T;
    const face = poly(cr(OUTLINE, true, 3));
    P.add(face, lin(0, -15, 0, 17, [[0, F.lt], [0.5, F.base], [1, F.sh1]]));
    P.band(face, cr([[-10, -12], [-17, -1], [-12, 12]], false, 4), swell(7, 0.6), rgba(F.sh2, 0.6), { blur: 3 });
    P.band(face, cr([[-7, 15], [4, 17], [12, 18]], false, 4), swell(3, 0.3), rgba(F.sh2, 0.5), { blur: 1.6 });
    P.glow(face, 3, -10, 10, F.hi, 0.9);
    // the soft peach muzzle, melting into the coat
    const mz = new Path2D();
    for (const [x, y, rx, ry, r] of [[16.4, 8.4, 7.6, 6.6, 0.42], [18.4, 11.4, 5.6, 5, 0]]) mz.addPath(ell(x, y, rx, ry, r));
    P.detail(mz, lin(0, 3, 0, 18, [[0, M.hi], [0.55, M.base], [1, M.sh]]), { clip: face, blur: 1.6 });
    P.glow(face, 17.6, 5, 4.5, M.hi, 0.9);
    P.detail(ell(21.2, 8.6, 1.35, 0.9, 0.9), T.NOSE, { clip: face });
    // the star on her forehead, glowing softly
    P.glow(face, 11, -8, 6, STAR.base, 0.55);
    P.detail(softStar(10.4, -9.4, 4.1), STAR.edge, { clip: face });
    P.detail(softStar(10.4, -9.4, 3.1), lin(0, -12.6, 0, -6.4, [[0, '#ffe9a8'], [1, '#ffc04a']]), { clip: face });
    eye(P, face, ex.eye ?? {});
    if (ex.brow) {
      const b = ex.brow;
      P.stroke(cr([[0.6, -8.4 + b * 1.2], [3.2, -9.6], [6.2, -8.8 - b * 1.2]], false, 4), rgba(T.out, 0.85), 0.9, { clip: face });
    }
    P.detail(ell(6.6, 9.2, 3.8, 2.1, 0.2), rgba(T.BLUSH, 0.48 * (ex.blush ?? 0.8)), { clip: face, blur: 1.3 });
    mouthOf(P, face, ex.mouth ?? 'smile');
    P.band(face, cr([[2, -15], [11, -10.6], [17, -2.6], [21.6, 3.6]], false, 4), swell(1.3, 0.1), rgba(F.hi, 0.9), { blur: 0.5 });
  }, { out: T.out, lw: LWD });
}

// The rig calls this in its head frame, game px.
export function drawHeadArt(ctx, mode, flash = 0, name = 'calm') {
  ctx.save();
  ctx.scale(FK, FK);
  drawPiece(ctx, headPiece(name), mode, flash);
  ctx.restore();
}
