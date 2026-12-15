// The Magpie Keykeeper's head, crown, keys and ribbon colours (2026-12-15, a new monster for Rootwood Hollow's Root Gate,
// in the Acorn Keykeeper's slot): painted with the bosses' fine painting kit (render/bossart/kit.js); its eye offered as
// styles on a switch (EYE_STYLES) for the player to pick from.
// Who it is: the keeper of the Root Gate's keys, chosen because nothing shiny has ever got away from it. Midnight blue
// with a teal sheen, a cream belly, a very long tail. It wears a ring somebody lost for a crown, a size too small, and
// the gate's keys on a ribbon round its neck, where everyone can see them.
// Design units: FK game px each, the skull's middle at the origin, y down, facing right (+x); the keys hang from their own.
import { cr, poly, ribbon, swell, rgba, mixHex, lin, ell, piece, drawPiece, clamp } from '../bossart/kit.js';
import { eyeGeom, irisAt } from '../bossart/face.js';

// How big it is drawn, against the songbird base (base.js takes it as its scale).
export const SIZE = 0.88;
const SKULL = 9.4; // (its skull's radius in base units, over 16 design units)
export const FK = (SKULL * SIZE) / 16;
const LWD = 2 / FK;

export const T = {
  out: '#2c2a52',
  F: { hi: '#8fa0e0', lt: '#6a78c0', base: '#4d5498', sh: '#3b3d78', deep: '#312f62' },
  SHEEN: { teal: '#4fb8bc', lt: '#9be8dc', violet: '#8a63c0' },
  CREAM: { hi: '#fffdf8', base: '#fbf1e6', sh: '#dccfe0', deep: '#b9a9cc' },
  PATCH: { lt: '#dcdcf8', base: '#b4b6e6' },
  BEAK: { hi: '#ffe6a4', lt: '#ffcf78', base: '#f4ad4e', sh: '#d4803a', line: '#8a4a34' },
  MOUTH: { inside: '#8e3a52', tongue: '#ff9aa8' },
  GOLD: { hi: '#fff4bc', lt: '#ffdc74', base: '#f2b840', sh: '#c9842c', line: '#8a5428' },
  SILVER: { hi: '#ffffff', lt: '#e4ecf8', base: '#b8c6dc', sh: '#8492b4', line: '#56608a' },
  COPPER: { hi: '#ffe0c8', lt: '#ffb694', base: '#e88a6c', sh: '#b85c50', line: '#7e3a40' },
  GEM: { hi: '#ffe2ee', lt: '#ff9ebe', base: '#ec5486', sh: '#b02e64' },
  RIBBON: { lt: '#ff8fa8', base: '#e0506e', sh: '#a83456' },
  BLUSH: '#ff8fa6',
  WHITE: '#fffdfa',
  LASH: '#28244a',
};

export const EYE_STYLES = {
  A: { label: 'A  treasure: warm gold, a little star shining in it' },
  B: { label: 'B  haughty: teal, half shut, looking down its beak at you' },
  C: { label: 'C  jewel: a rose-red eye cut like a gem' },
};
export const EYE = { style: 'A' };
const IRIS = {
  A: { ring: '#6a3416', dk: '#a45a1c', mid: '#d88a24', base: '#f8bc40', lt: '#fff0a4' },
  B: { ring: '#123f4c', dk: '#1b5f6c', mid: '#2c8f94', base: '#58c8bc', lt: '#c6f8e2' },
  C: { ring: '#5a1238', dk: '#8e1f54', mid: '#cc3a72', base: '#f2709a', lt: '#ffd0dc' },
};
const STY = {
  A: { fam: 'round', k: [1.06, 1.08], ir: [0.66, 0.68], lid: 0, pupil: 0.4 },
  B: { fam: 'round', k: [1.1, 1], ir: [0.62, 0.68], lid: 0.3, pupil: 0.42 },
  C: { fam: 'round', k: [1.06, 1.08], ir: [0.68, 0.7], lid: 0.04, pupil: 0.3 },
};
const EYE_AT = { x: 3.6, y: 0.5, w: 11.8, h: 13.2, o: -1 };

function eye(P, clip, sp) {
  const e = EYE_AT;
  const S = STY[EYE.style] ?? STY.A;
  const IR = IRIS[EYE.style] ?? IRIS.A;
  const w = e.w * 0.5;
  if (sp.joy) return P.stroke(cr([[e.x - w, e.y + 2.6], [e.x - w * 0.55, e.y - 1.4], [e.x, e.y - 2.7], [e.x + w * 0.55, e.y - 1.4], [e.x + w, e.y + 2.6]], false, 5), T.LASH, 1.8, { clip });
  if (sp.tight) return P.stroke(cr([[e.x - w, e.y - 3], [e.x + w * 0.7, e.y + 0.6], [e.x - w, e.y + 3.8]], false, 2), T.LASH, 1.8, { clip });
  if ((sp.close ?? 0) > 0.9) {
    P.stroke(cr([[e.x - w, e.y + 0.6], [e.x - w * 0.5, e.y + 2.8], [e.x, e.y + 3.5], [e.x + w * 0.5, e.y + 2.8], [e.x + w * 0.95, e.y + 0.8]], false, 5), T.LASH, 1.8, { clip });
    return P.stroke([[e.x - w, e.y + 0.7], [e.x - w - 1.8, e.y + 0.1]], T.LASH, 1.2, { clip });
  }
  const g = eyeGeom(S.fam, e.x, e.y, e.w * S.k[0], e.h * S.k[1], e.o, { lid: clamp(S.lid + (sp.lid ?? 0), 0, 0.95), bot: sp.bot ?? 0 });
  const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
  const W = [clip, open];
  P.detail(open, lin(0, e.y - e.h / 2, 0, e.y + e.h / 2, [[0, mixHex(T.WHITE, '#b9b4e0', 0.6)], [0.5, T.WHITE]]), { clip });
  const ia = irisAt(g, { look: (sp.look ?? [0, 0]).map((v) => v * 0.24), ik: sp.ik ?? 1 }, { r: S.ir, drop: 0.04 });
  const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
  const WI = [...W, iris];
  P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.4, IR.mid], [0.76, IR.base], [1, IR.lt]]), { clip: W });
  if (EYE.style === 'C') {
    // (cut like a gem: its facets, light and dark by turns round a flat middle)
    for (let i = 0; i < 8; i++) {
      const q = (i / 8) * Math.PI * 2 + 0.2;
      const r = (i + 1) / 8 * Math.PI * 2 + 0.2;
      const at = (an, k) => [ia.x + Math.cos(an) * ia.rx * k, ia.y + Math.sin(an) * ia.ry * k];
      P.detail(poly([at(q, 0.42), at(q, 1.05), at(r, 1.05), at(r, 0.42)]), rgba(i % 2 ? IR.lt : IR.ring, i % 2 ? 0.42 : 0.24), { clip: WI });
    }
  } else P.detail(ell(ia.x, ia.y + ia.ry * 0.58, ia.rx * 0.72, ia.ry * 0.34), rgba(IR.lt, 0.65), { clip: WI, blur: 0.8 });
  P.detail(ell(ia.x, ia.y, ia.rx * S.pupil, ia.ry * S.pupil), rgba(IR.ring, 0.92), { clip: WI, blur: 0.4 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: IR.ring, slw: 0.8 });
  P.detail(poly(ribbon(g.top, () => e.h * 0.2, { n: 1 })), rgba(IR.ring, 0.34), { clip: W, blur: 0.7 });
  const gx = ia.x + ia.rx * (EYE.style === 'A' ? 0.2 : 0.32);
  const gy = ia.y - ia.ry * (EYE.style === 'B' ? 0.12 : EYE.style === 'A' ? 0.2 : 0.34);
  if (EYE.style === 'A') {
    // (a soft four-pointed star: something shiny has been seen)
    const r = ia.rx * 0.6;
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const q = (i * Math.PI) / 4 - Math.PI / 2;
      const k = i % 2 ? 0.42 : 1;
      pts.push([gx + Math.cos(q) * r * k, gy + Math.sin(q) * r * k]);
    }
    P.detail(poly(cr(pts, true, 4)), '#ffffff', { clip: W });
  } else P.detail(ell(gx, gy, ia.rx * 0.3, ia.ry * 0.26, -0.3), '#ffffff', { clip: W });
  P.detail(ell(ia.x - ia.rx * 0.4, ia.y + ia.ry * 0.44, ia.rx * 0.15, ia.rx * 0.15), rgba('#ffffff', 0.92), { clip: W });
  const N = g.top.length;
  P.detail(poly(ribbon(g.top, (u) => 0.9 + u * 1.1, { n: 3, caps: false })), T.LASH);
  for (let i = 0; i < 2; i++) {
    const b = g.top[Math.max(0, N - 1 - i)];
    P.detail(poly(ribbon([b, [b[0] + e.o * 1.6, b[1] - 0.8 - i * 0.6], [b[0] + e.o * (2.8 - i * 0.5), b[1] - 1.2 - i * 1.4]], (u) => 1.3 * (1 - u) + 0.06, { n: 5, caps: false })), T.LASH);
  }
}

// Its expressions: the eye; the brow (its tilt: + worried, - set); blush. (Its beak opens on the rig.)
const EXPR = {
  calm: { eye: { look: [0.12, 0] }, blush: 0.8 },
  blink: { eye: { close: 1 }, blush: 0.8 },
  happy: { eye: { joy: 1 }, blush: 1.3 },
  set: { eye: { look: [0.5, 0.05], lid: 0.12 }, brow: -1, blush: 0.6 },
  ouch: { eye: { tight: 1 }, brow: 1, blush: 0.9 },
  // (its lids on the way down to a shut eye, or up from one)
  half: { eye: { look: [0.12, 0.1], lid: 0.46 }, blush: 0.8 },
  // eyes shut, brow up, terribly pleased with itself
  proud: { eye: { close: 1 }, brow: 0.8, blush: 1.1 },
  // something shiny
  starry: { eye: { look: [0.35, -0.1], lid: -0.12, ik: 1.12 }, brow: 0.7, blush: 1.4 },
  panic: { eye: { look: [0.1, 0.1], lid: -0.2, ik: 0.6 }, brow: 1.5, blush: 0.5 },
  down: { eye: { look: [0.5, 0.75], lid: 0.06 }, blush: 0.9 },
  // looking out of the corner of its eye: did anybody see that?
  side: { eye: { look: [-1, 0.05], lid: 0.12 }, brow: 0.5, blush: 1.1 },
};
export const FACES = Object.keys(EXPR);
export const SHUT = ['blink', 'happy', 'ouch', 'proud'];

// Its head: a round soft ball with a flick of feathers at the nape.
const SKIN = cr([[15.4, -1], [12.6, -10], [4.6, -15.4], [-5.4, -15], [-13, -9.4], [-16.4, -1.4], [-19.4, 4.8], [-15.6, 5.6], [-17.4, 10.6], [-11.6, 10.8], [-4, 15], [6, 14.8], [13, 10], [15.8, 4.6]], true, 6);
export function headPiece(name = 'calm') {
  const ex = EXPR[name] ?? EXPR.calm;
  return piece(`mag:head:${EYE.style}:${name}`, [-23, -20, 20, 20], (P) => {
    const { F } = T;
    const face = poly(SKIN);
    P.add(face, lin(0, -16, 0, 15, [[0, F.lt], [0.42, F.base], [1, F.sh]]));
    P.band(face, cr([[-10, -13], [-16, -2], [-14, 9], [-3, 15]], false, 4), swell(6, 0.6), rgba(F.deep, 0.6), { blur: 2.6 });
    // (the sheen over its crown: teal, a violet edge behind it)
    P.band(face, cr([[-12, -8], [-5, -12.8], [4, -13.4], [11, -9]], false, 4), swell(5, 1), rgba(T.SHEEN.violet, 0.55), { blur: 1.8 });
    P.band(face, cr([[-8, -10.6], [-1, -13.6], [6, -12.6], [11.6, -8]], false, 4), swell(2.8, 0.6), rgba(T.SHEEN.teal, 0.85), { blur: 1.2 });
    // (a pale patch of soft feathers round the eye, running into the beak)
    const patch = poly(cr([[-4.6, -1], [-1.6, -7.6], [5, -9], [11.4, -5.6], [15.6, 1], [14.6, 7.6], [8, 11.4], [0.4, 9.6], [-4, 5]], true, 6));
    P.detail(patch, lin(0, -9, 0, 11, [[0, T.PATCH.base], [0.6, T.PATCH.lt], [1, T.CREAM.base]]), { clip: face });
    eye(P, face, ex.eye ?? {});
    if (ex.brow) {
      const b = ex.brow;
      P.stroke(cr([[-0.6, -8.4 + b], [2.8, -9], [7.4, -7.6 - b]], false, 4), T.LASH, 1.2, { clip: face });
    }
    P.detail(ell(2, 9, 3.8, 1.9, 0.15), rgba(T.BLUSH, 0.62 * (ex.blush ?? 0.8)), { clip: face, blur: 1 });
  }, { out: T.out, lw: LWD });
}

// Its beak, the lower half and the upper: short and stout, curving down to a blunt point, warm gold.
const BEAK_AT = [12.4, 4.6];
function beakPiece(lower) {
  return piece(`mag:beak:${lower ? 'lo' : 'up'}`, [6, -6, 32, 18], (P) => {
    const { BEAK, MOUTH } = T;
    if (lower) {
      const b = poly(cr([[11.6, 5], [15.6, 5.4], [19.4, 5.6], [18, 8], [15, 9], [12, 8.2]], true, 6));
      P.add(b, lin(0, 4, 0, 10, [[0, BEAK.sh], [1, BEAK.base]]));
      P.detail(ell(16, 5, 4.6, 1.2, 0.05), MOUTH.inside, { clip: b });
      P.detail(ell(15.6, 5.6, 3, 0.8, 0.05), MOUTH.tongue, { clip: b });
    } else {
      const b = poly(cr([[10.6, 3], [12.6, 0.2], [15.6, 0], [18.8, 1.8], [21.8, 4.8], [22, 6.4], [19.6, 6.4], [15.6, 6.5], [11.4, 6.5]], true, 6));
      P.add(b, lin(0, -2, 0, 7, [[0, BEAK.lt], [0.55, BEAK.base], [1, BEAK.sh]]));
      P.band(b, cr([[13.2, 1.5], [15.8, 1.7], [18.4, 3.1], [20.4, 4.9]], false, 4), swell(1.8, 0.6), rgba(BEAK.hi, 0.95), { blur: 0.6 });
      P.detail(ell(14.6, 3, 0.8, 0.45, 0.4), rgba(BEAK.line, 0.75), { clip: b });
      P.stroke(cr([[12.6, 0.2], [10.6, 3], [11.4, 6.5]], false, 5), rgba(BEAK.line, 0.7), 0.9);
      P.stroke(cr([[8.8, 5], [10.2, 6.7], [13, 6.9], [17, 6.6]], false, 5), rgba(BEAK.line, 0.85), 0.8);
    }
  }, { out: T.out, lw: LWD });
}

// Its crown: a lost ring, sat on its head with the stone to the front. (Its own frame: the middle of its foot.)
function crownPiece() {
  return piece('mag:crown', [-14, -18, 16, 7], (P) => {
    const { GOLD, GEM } = T;
    // (the far side of the band, seen inside)
    P.add(ell(0, -3.6, 9, 3), GOLD.sh);
    P.detail(ell(0, -3, 7.2, 1.9), rgba(GOLD.line, 0.75));
    const band = poly(cr([[-9, -3.6], [-8.6, 0.6], [-5, 2.8], [0, 3.4], [5, 2.8], [8.6, 0.6], [9, -3.6], [5.6, -1.4], [0, -0.6], [-5.6, -1.4]], true, 5));
    P.add(band, lin(-9, 0, 9, 0, [[0, GOLD.sh], [0.3, GOLD.base], [0.62, GOLD.lt], [1, GOLD.base]]));
    P.stroke(cr([[-7.6, -1.6], [-4, 0.4], [0.6, 1]], false, 5), rgba(GOLD.hi, 0.95), 0.9, { clip: band });
    // (its stone, held to the front of the band by two claws)
    const gem = poly([[-2.6, -5.6], [0, -9.4], [5, -9.4], [7.6, -5.6], [2.5, 1.6]]);
    P.add(gem, lin(0, -9.4, 0, 1.6, [[0, GEM.lt], [0.5, GEM.base], [1, GEM.sh]]));
    P.detail(poly([[0, -9.4], [5, -9.4], [4.2, -5.8], [0.8, -5.8]]), rgba(GEM.hi, 0.85), { clip: gem });
    P.detail(poly([[4.2, -5.8], [7.6, -5.8], [2.5, 1.6]]), rgba(GEM.sh, 0.5), { clip: gem });
    P.detail(ell(-0.4, -6.8, 0.9, 0.9), '#ffffff', { clip: gem });
    P.stroke(cr([[-1.6, 1.4], [-1.4, -1.8], [-0.4, -2.8]], false, 4), GOLD.lt, 1.5);
    P.stroke(cr([[6.6, 1], [6.4, -1.8], [5.4, -2.8]], false, 4), GOLD.lt, 1.5);
  }, { out: T.out, lw: LWD });
}

// ---------- The keys, each hung from its own origin ----------
export const KEYS = [
  { m: 'COPPER', len: 15, bow: 'round', q: 0.5 },
  { m: 'SILVER', len: 17, bow: 'square', q: -0.46 },
  { m: 'GOLD', len: 21, bow: 'heart', q: 0.02 },
];
const KLW = 1.1;
export const KK = 0.3; // (game px to a key's unit)
function keyPiece(i) {
  const K = KEYS[i];
  return piece(`mag:key:${i}`, [-9, -3, 10, 26], (P) => {
    const M = T[K.m];
    const sh = lin(-5, 0, 5, 0, [[0, M.sh], [0.4, M.base], [0.75, M.lt], [1, M.base]]);
    const L = K.len;
    P.add(poly([[1, L - 6.4], [5.4, L - 6.4], [5.4, L - 4], [3.4, L - 4], [3.4, L - 2.6], [6, L - 2.6], [6, L - 0.2], [1, L - 0.2]]), sh);
    P.add(poly(cr([[-1.5, 6], [1.5, 6], [1.6, L], [0, L + 0.9], [-1.6, L]], true, 2)), sh);
    const bow = K.bow === 'heart' ? cr([[0, 1.2], [3, -0.8], [6, 1.6], [5, 5.6], [0, 10], [-5, 5.6], [-6, 1.6], [-3, -0.8]], true, 5) : K.bow === 'square' ? cr([[0, -0.6], [4.6, 3.8], [0, 8.4], [-4.6, 3.8]], true, 2) : cr([[0, -0.6], [3.6, 0.8], [4.8, 4], [3.6, 7], [0, 8.4], [-3.6, 7], [-4.8, 4], [-3.6, 0.8]], true, 4);
    P.add(poly(bow), sh);
    P.detail(K.bow === 'heart' ? poly(cr([[0, 3.6], [2.2, 2.4], [3, 4.4], [0, 7.2], [-3, 4.4], [-2.2, 2.4]], true, 4)) : ell(0, 3.9, 1.9, 1.9), M.line);
    P.stroke([[-0.5, 9.6], [-0.5, L - 1]], rgba(M.hi, 0.95), 0.8);
  }, { out: T.out, lw: KLW / KK });
}
export const drawCrown = (ctx, mode) => drawPiece(ctx, crownPiece(), mode);
export function drawKey(ctx, mode, flash, i) {
  ctx.save();
  ctx.scale(KK, KK);
  if (mode !== 'line') drawPiece(ctx, keyPiece(i), 'line', flash);
  drawPiece(ctx, keyPiece(i), mode, flash);
  ctx.restore();
}

// The rig calls this in its head frame, game px. `open` how far its beak is open (0..1); `crown` the ring's own lift
// (units), tilt (radians) and slide forward (units) on its head.
export function drawHeadArt(ctx, mode, flash = 0, { face = 'calm', open = 0, crown = [0, 0] } = {}) {
  ctx.save();
  ctx.scale(FK, FK);
  const half = (lower, r) => {
    ctx.save();
    ctx.translate(...BEAK_AT);
    ctx.rotate(r);
    ctx.translate(-BEAK_AT[0], -BEAK_AT[1]);
    drawPiece(ctx, beakPiece(lower), mode, flash);
    ctx.restore();
  };
  drawPiece(ctx, headPiece(face), mode, flash);
  half(true, open * 0.5);
  half(false, -open * 0.2);
  if (crown) {
    ctx.translate(-2.4 + (crown[2] ?? 0), -15 - crown[0]);
    ctx.rotate(-0.16 + crown[1]);
    drawPiece(ctx, crownPiece(), mode, flash);
  }
  ctx.restore();
}

// A coin it has just taken off you (its middle at the origin, design units of KK).
export function drawCoin(ctx, k = 1) {
  const pc = piece('mag:coin', [-9, -9, 9, 9], (P) => {
    const M = T.GOLD;
    const c = ell(0, 0, 7, 7);
    P.add(c, lin(-6, -6, 6, 6, [[0, M.lt], [0.5, M.base], [1, M.sh]]));
    P.detail(ell(0, 0, 4.6, 4.6), 'rgba(0,0,0,0)', { clip: c, stroke: M.line, slw: 0.9 });
    P.detail(poly(cr([[0, -3], [0.9, -0.9], [3, 0], [0.9, 0.9], [0, 3], [-0.9, 0.9], [-3, 0], [-0.9, -0.9]], true, 3)), M.hi, { clip: c });
  }, { out: T.out, lw: 1.3 / KK });
  ctx.save();
  ctx.scale(KK * k, KK * k);
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
}
