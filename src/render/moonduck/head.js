// The Moon-Paint Duck's head (2026-12-15, a new monster for Starfall Heights in the Windsock Albatross's slot): painted
// with the bosses' fine painting kit (render/bossart/kit.js); its eye offered as styles on a switch (EYE_STYLES) for the
// player to pick from, drawn from this real head by the studio's `styles` sheet.
// Who she is: one of the painters putting the moon's light back on while it's in for repairs. She wears her paint pot
// upside down for a helmet, its wire handle for a chin strap (the wooden grip under her chin like a bow tie), and it was
// not quite empty: moon paint drips from its rim. Her tail is her brush.
// Its design units: 1 unit = FK game px; the skull's middle at the origin, y down, facing right (+x); one light from the
// upper right. The rig draws it in its head frame (base.js drawHead).
import { cr, poly, ribbon, swell, rgba, mixHex, lin, ell, piece, drawPiece, clamp } from '../bossart/kit.js';
import { eyeGeom, irisAt } from '../bossart/face.js';

// How big she is drawn, against the duck base (base.js takes it as her scale).
export const SIZE = 0.82;
// (her skull's radius in base units, over 16 design units)
const SKULL = 9.4;
export const FK = (SKULL * SIZE) / 16;
const LWD = 2 / FK;

export const T = {
  out: '#7a5f7c',
  F: { hi: '#ffffff', lt: '#fffdf6', base: '#fbf2e4', sh1: '#f0dcd2', sh2: '#dcbfc4' },
  BILL: { hi: '#ffd98e', lt: '#ffc06a', base: '#f9a24c', sh: '#e27f3e', line: '#9c4f3a' },
  MOUTH: { inside: '#93404e', tongue: '#f79aa2' },
  POT: { hi: '#c9ecff', lt: '#96cdf0', base: '#6aa6dc', sh: '#4c7dbc', deep: '#3b5f9c', in: '#324a80' },
  GRIP: { lt: '#ff9aa6', base: '#e8647c', sh: '#b8445f' },
  WIRE: '#8d88a8',
  PAINT: { hi: '#fffde2', lt: '#fff3b0', base: '#ffe07c', sh: '#f4b850', edge: '#d99a45' },
  BLUSH: '#ff8f94',
  WHITE: '#fffdfa',
  LASH: '#473049',
};

export const EYE_STYLES = {
  A: { label: 'A  moonlit: deep plum, a crescent moon shining in it' },
  B: { label: 'B  dreamy painter: sea green, sleepy lids, long lashes' },
  C: { label: 'C  amazed: huge and round, sky blue with a gold ring' },
};
export const EYE = { style: 'B' };
const IRIS = {
  A: { ring: '#33204a', dk: '#47306a', mid: '#6d4c9a', base: '#a27ccc', lt: '#f0c8ea' },
  B: { ring: '#143e42', dk: '#1d5a5c', mid: '#2f8582', base: '#5ebcab', lt: '#c4f4d4' },
  C: { ring: '#1d3766', dk: '#28508c', mid: '#3f7fc4', base: '#7cbcec', lt: '#ffe79a' },
};
const STY = {
  A: { k: [1.04, 1.04], ir: [0.68, 0.7], lid: 0, lash: 1, pupil: 0.36, roll: 0.45 },
  B: { k: [1.08, 0.96], ir: [0.6, 0.64], lid: 0.3, lash: 1.5, pupil: 0.44, roll: 0.5 },
  C: { k: [1.1, 1.14], ir: [0.6, 0.62], lid: 0, lash: 1, pupil: 0.44, roll: 0.45 },
};

const EYE_AT = { x: 3.5, y: 1.2, w: 10, h: 11.6, o: -1 };
function eye(P, clip, sp) {
  const e = EYE_AT;
  const S = STY[EYE.style] ?? STY.A;
  const IR = IRIS[EYE.style] ?? IRIS.A;
  const w = e.w * 0.5;
  if (sp.joy) {
    // (shut with joy: an arch, the corners down)
    P.stroke(cr([[e.x - w, e.y + 2.4], [e.x - w * 0.55, e.y - 1.3], [e.x, e.y - 2.6], [e.x + w * 0.55, e.y - 1.3], [e.x + w, e.y + 2.4]], false, 5), T.LASH, 1.6, { clip });
    return;
  }
  if (sp.tight) {
    P.stroke(cr([[e.x - w, e.y - 2.2], [e.x - w * 0.2, e.y - 0.8], [e.x + w * 0.7, e.y + 0.6], [e.x - w * 0.2, e.y + 1.8], [e.x - w, e.y + 3]], false, 3), T.LASH, 1.5, { clip });
    return;
  }
  const g = eyeGeom('round', e.x, e.y, e.w * S.k[0], e.h * S.k[1], e.o, { lid: clamp(S.lid + (sp.lid ?? 0), 0, 0.95), close: sp.close ?? 0, bot: sp.bot ?? 0 });
  if ((sp.close ?? 0) > 0.9) {
    // (shut: a soft curve hanging down, a lash at its back corner)
    P.stroke(cr([[e.x - w, e.y + 0.6], [e.x - w * 0.5, e.y + 2.8], [e.x, e.y + 3.5], [e.x + w * 0.5, e.y + 2.8], [e.x + w * 0.95, e.y + 0.8]], false, 5), T.LASH, 1.5, { clip });
    P.stroke([[e.x - w, e.y + 0.7], [e.x - w - 1.6, e.y + 0.2]], T.LASH, 0.9);
    return;
  }
  const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
  const W = [clip, open];
  P.detail(open, lin(0, e.y - e.h / 2, 0, e.y + e.h / 2, [[0, mixHex(T.WHITE, '#dccbe0', 0.6)], [1, T.WHITE]]), { clip });
  const ia = irisAt(g, { look: (sp.look ?? [0, 0]).map((v) => v * S.roll) }, { r: S.ir, drop: 0.04 });
  const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
  const WI = [...W, iris];
  P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.42, IR.mid], [0.78, IR.base], [1, IR.lt]]), { clip: W });
  P.detail(ell(ia.x, ia.y + ia.ry * 0.58, ia.rx * 0.72, ia.ry * 0.34), rgba(IR.lt, 0.6), { clip: WI, blur: 0.8 });
  if (EYE.style === 'C') P.detail(ell(ia.x, ia.y, ia.rx * 0.6, ia.ry * 0.6), 'rgba(0,0,0,0)', { clip: WI, stroke: rgba('#ffd866', 0.95), slw: 0.75 });
  P.detail(ell(ia.x, ia.y, ia.rx * S.pupil, ia.ry * S.pupil), rgba(IR.ring, 0.9), { clip: WI, blur: 0.4 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: IR.ring, slw: 0.7 });
  P.detail(poly(ribbon(g.top, () => e.h * 0.2, { n: 1 })), rgba(IR.ring, 0.3), { clip: W, blur: 0.7 });
  const gx = ia.x + ia.rx * 0.3;
  const gy = ia.y - ia.ry * 0.36;
  if (EYE.style === 'A') {
    // (a little crescent moon for a glint)
    const r = ia.rx * 0.52;
    const moon = [];
    for (let i = 0; i <= 12; i++) {
      const q = -2.5 + (i / 12) * 4.1;
      moon.push([gx + Math.cos(q) * r, gy + Math.sin(q) * r]);
    }
    for (let i = 12; i >= 0; i--) {
      const q = -2.5 + (i / 12) * 4.1;
      const k = 1 - 0.62 * Math.sin((i / 12) * Math.PI);
      moon.push([gx + Math.cos(q) * r * k, gy + Math.sin(q) * r * k]);
    }
    P.detail(poly(moon), '#fffbe4', { clip: W });
  } else P.detail(ell(gx, gy + (EYE.style === 'B' ? ia.ry * 0.18 : 0), ia.rx * 0.3, ia.ry * 0.26, -0.3), '#ffffff', { clip: W });
  P.detail(ell(ia.x - ia.rx * 0.38, ia.y + ia.ry * 0.42, ia.rx * 0.14, ia.rx * 0.14), rgba('#ffffff', 0.92), { clip: W });
  const N = g.top.length;
  P.detail(poly(ribbon(g.top, (u) => (0.6 + u * 0.8) * S.lash, { n: 3, caps: false })), T.LASH);
  for (let i = 0; i < (S.lash > 1.2 ? 3 : 2); i++) {
    const b = g.top[Math.max(0, N - 1 - i * 2)];
    P.detail(poly(ribbon([b, [b[0] + e.o * (1.5 + i * 0.1), b[1] - 0.7 - i * 0.5], [b[0] + e.o * (2.5 - i * 0.3), b[1] - 0.8 - i * 1.1]], (u) => 1.1 * (1 - u) + 0.05, { n: 5, caps: false })), T.LASH);
  }
}

// Her expressions: the eye (look, lid, close); the brow (its tilt: + worried, - set); blush. (Her bill opens on the rig.)
const EXPR = {
  calm: { eye: { look: [0.15, 0] }, blush: 0.8 },
  blink: { eye: { close: 1 }, blush: 0.8 },
  happy: { eye: { joy: 1 }, blush: 1.3 },
  set: { eye: { look: [0.5, 0], lid: 0.14 }, brow: -1, blush: 0.7 },
  amazed: { eye: { look: [0.2, 0.2], lid: -0.3 }, brow: 1, blush: 1 },
  up: { eye: { look: [0.3, -0.7], lid: -0.2 }, brow: 0.6, blush: 0.8 },
  down: { eye: { look: [0.6, 0.6], lid: 0.08 }, blush: 0.8 },
  // squinting at something on the end of her own bill
  cross: { eye: { look: [1.1, 0.5], lid: -0.1 }, brow: -0.6, blush: 1 },
  // shut tight, shaking
  squeeze: { eye: { tight: 1 }, blush: 1 },
  ouch: { eye: { close: 1 }, brow: 1, blush: 0.9 },
};
export const FACES = Object.keys(EXPR);

// Her head: a round soft ball, fuller at the cheek.
const SKIN = cr([[15.6, -2], [12.4, -10.6], [4, -15.6], [-6, -14.8], [-13.6, -8.6], [-16, 1], [-12.6, 10.4], [-4, 15.2], [6, 15], [13, 10.4], [16, 4.4]], true, 6);
export function headPiece(name = 'calm', bare = false) {
  const ex = EXPR[name] ?? EXPR.calm;
  return piece(`md:head:${EYE.style}:${name}${bare ? ':bare' : ''}`, [-20, -20, 20, 20], (P) => {
    const { F } = T;
    const face = poly(SKIN);
    P.add(face, lin(0, -14, 0, 15, [[0, F.lt], [0.55, F.base], [1, F.sh1]]));
    P.band(face, cr([[-9, -13], [-16, -1], [-11, 11], [-2, 15]], false, 4), swell(6, 0.6), rgba(F.sh2, 0.55), { blur: 2.8 });
    P.glow(face, 8, -6, 10, F.hi, 0.9);
    // (the pot's soft shade on her forehead)
    if (!bare) P.band(face, cr([[-15, -5], [-4, -8], [6, -9.2], [15, -8]], false, 4), swell(5, 2.6), rgba('#a9a0cc', 0.5), { blur: 1.8 });
    eye(P, face, ex.eye ?? {});
    if (ex.brow) {
      const b = ex.brow;
      P.stroke(cr([[-0.4, -6.7 + b * 1], [2.4, -7.4], [5.6, -6.7 - b * 1]], false, 4), rgba(T.out, 0.85), 0.9, { clip: face });
    }
    P.detail(ell(2.6, 10.2, 4, 2.2, 0.1), rgba(T.BLUSH, 0.5 * (ex.blush ?? 0.8)), { clip: face, blur: 1.3 });
  }, { out: T.out, lw: LWD });
}

// Her bill, the lower half and the upper one (its root on her face): broad, scooped, round-ended, turned up in a smile.
const BILL_AT = [12.6, 6.2];
function billPiece(lower) {
  return piece(`md:bill:${lower ? 'lo' : 'up'}`, [4, -6, 36, 20], (P) => {
    const { BILL, MOUTH } = T;
    if (lower) {
      const b = poly(cr([[11.4, 6], [17, 6.4], [22, 6.6], [25.2, 6.4], [25.4, 9], [22, 10.6], [16.6, 10.6], [12.4, 9]], true, 6));
      P.add(b, lin(0, 6, 0, 12, [[0, BILL.sh], [1, BILL.base]]));
      P.detail(ell(18.6, 6.2, 6.2, 1.6, 0.03), MOUTH.inside, { clip: b });
      P.detail(ell(18.2, 6.8, 4.2, 1, 0.03), MOUTH.tongue, { clip: b });
    } else {
      const b = poly(cr([[10.6, 3], [13, -0.2], [16.4, 0], [20, 2.4], [24, 2.8], [27.2, 3.6], [28.2, 6], [26, 8], [21, 8.3], [16, 8.2], [11.4, 8.2], [9.4, 6.4]], true, 6));
      P.add(b, lin(0, -1, 0, 9, [[0, BILL.lt], [0.5, BILL.base], [1, BILL.sh]]));
      P.band(b, cr([[13.6, 1.6], [17.4, 2.6], [21, 4.4], [25.6, 4.8]], false, 4), swell(2, 0.8), rgba(BILL.hi, 0.95), { blur: 0.8 });
      P.detail(ell(16.8, 3.2, 1.1, 0.6, 0.5), rgba(BILL.line, 0.8), { clip: b });
      // (its edge where it lies over her cheek, and the turned-up corner of her smile)
      P.stroke(cr([[13, -0.2], [10.6, 3], [9.4, 6.4]], false, 5), rgba(BILL.line, 0.75), 0.8);
      P.stroke(cr([[8.6, 5.4], [9.6, 7.2], [12, 8], [16, 8]], false, 5), rgba(BILL.line, 0.9), 0.8);
    }
  }, { out: T.out, lw: LWD });
}

// The pot: upside down on her head, its rim the wide end; enamel blue with a crescent on it; moon paint dripping from
// under its rim. In the head's frame, a touch back and tilted.
function potPiece() {
  return piece('md:pot', [-26, -42, 26, 4], (P) => {
    const { POT, PAINT } = T;
    // (the paint first: it hangs from inside the rim, over her forehead)
    const drip = poly(cr([[-15.4, -9], [-14.8, -5], [-13.2, -3.4], [-11.6, -5.2], [-10, -7.4], [-7.6, -7], [-6.2, -3.4], [-4.6, -1.4], [-2.8, -3.4], [-1.8, -7.2], [1.2, -8.2], [4, -8.6], [6.4, -8.6], [8.2, -6.6], [9.6, -5.6], [11, -6.8], [12, -9], [14.4, -9.6], [15, -12], [0, -14], [-15, -13]], true, 5));
    P.add(drip, lin(0, -12, 0, -1, [[0, PAINT.base], [1, PAINT.lt]]));
    P.detail(drip, 'rgba(0,0,0,0)', { stroke: PAINT.edge, slw: 0.7 });
    for (const [x, y, r] of [[-12.6, -6, 0.8], [-4.4, -4, 0.95], [9.8, -7.4, 0.7]]) P.detail(ell(x, y, r * 0.7, r * 1.5, 0.1), rgba(PAINT.hi, 0.95), { clip: drip });
    const can = poly(cr([[-15.6, -10.4], [-14.6, -20], [-13.4, -29.4], [-11.4, -31.8], [0, -33.2], [11, -31.8], [13, -29.4], [14.4, -20], [15.6, -10.4], [8, -8.8], [0, -8.4], [-8, -8.8]], true, 5));
    P.add(can, lin(-15, 0, 15, 0, [[0, POT.sh], [0.28, POT.base], [0.7, POT.lt], [1, POT.base]]));
    P.band(can, cr([[-12, -31], [-13.6, -20], [-14.8, -10]], false, 4), swell(5, 4), rgba(POT.deep, 0.45), { blur: 2 });
    P.band(can, cr([[8.6, -29], [9.4, -20], [10.4, -12]], false, 4), swell(2.2, 1.2), rgba(POT.hi, 0.85), { blur: 0.8 });
    P.band(can, cr([[-11, -31], [0, -32.4], [10.6, -31]], false, 4), swell(1.4, 0.8), rgba(POT.hi, 0.8), { blur: 0.4 });
    // the ring round it, and its crescent moon label
    P.stroke(cr([[-13.4, -26.6], [0, -27.8], [13.2, -26.6]], false, 6), rgba(POT.deep, 0.55), 0.7, { clip: can });
    P.detail(ell(0.6, -19.2, 5.4, 5.2), rgba(POT.in, 0.5), { clip: can });
    const m = [];
    for (let i = 0; i <= 14; i++) { const q = 0.9 + (i / 14) * 4.5; m.push([0.4 + Math.cos(q) * 4, -19.2 + Math.sin(q) * 4]); }
    for (let i = 14; i >= 0; i--) { const q = 0.9 + (i / 14) * 4.5; const k = 1 - 0.56 * Math.sin((i / 14) * Math.PI); m.push([0.4 + Math.cos(q) * 4 * k, -19.2 + Math.sin(q) * 4 * k]); }
    P.detail(poly(m), lin(0, -23, 0, -15, [[0, PAINT.hi], [1, PAINT.base]]), { clip: can });
    // a run of paint down its side from the upturned bottom
    const run = poly(cr([[-12.4, -31.6], [-10.6, -26], [-9.6, -23.4], [-8.4, -22.8], [-7.4, -24.6], [-6.6, -28], [-5, -28.6], [-3.8, -26.8], [-2.6, -28.4], [-1.6, -33.4], [-7, -34]], true, 5));
    P.detail(run, lin(0, -33, 0, -22, [[0, PAINT.lt], [1, PAINT.base]]), { clip: can, stroke: PAINT.edge, slw: 0.5 });
    P.detail(ell(-8.6, -25, 0.5, 1.2, 0), rgba(PAINT.hi, 0.95), { clip: can });
    // the rolled rim
    const rim = poly(ribbon([[-17, -10.6], [-9, -8.9], [0, -8.4], [9, -8.9], [17, -10.6]], () => 3.4, { n: 8 }));
    P.add(rim, lin(0, -12, 0, -7, [[0, POT.hi], [0.45, POT.lt], [1, POT.sh]]));
    P.stroke(cr([[-16, -12.2], [-8, -10.8], [0, -10.2], [8, -10.8], [16, -12.2]], false, 6), rgba(POT.deep, 0.5), 0.6, { clip: can });
    P.detail(ell(-4.6, -9.6, 1.3, 1.3), T.WIRE, { stroke: POT.deep, slw: 0.5 });
  }, { out: T.out, lw: LWD });
}
// The handle for a chin strap: the wire down her cheek, the wooden grip under her chin.
function strapPiece() {
  return piece('md:strap', [-12, -14, 16, 26], (P) => {
    const { GRIP } = T;
    P.stroke(cr([[-4.6, -9.4], [-8, -2], [-7.2, 7], [-2.4, 13.8], [3, 15.8]], false, 6), T.WIRE, 1);
    P.stroke(cr([[-4.2, -9.4], [-7.5, -2], [-6.7, 6.8], [-2, 13.4]], false, 6), rgba('#e4e2f4', 0.9), 0.35);
    const g = poly(cr([[0.4, 13.8], [5, 14.2], [9.6, 13], [10.8, 15], [10, 17.4], [5.4, 18.4], [1, 17.6], [-0.4, 15.6]], true, 5));
    P.add(g, lin(0, 13, 0, 18.4, [[0, GRIP.lt], [0.5, GRIP.base], [1, GRIP.sh]]));
    P.detail(ell(5, 14.9, 3.2, 0.6, -0.05), rgba('#ffd8dc', 0.9), { clip: g });
  }, { out: T.out, lw: LWD });
}

// The rig calls this in its head frame, game px. `open` how far her bill is open (0..1); `pot` the pot's own lift (units)
// and tilt (radians) on her head, for a wobble, or null with the pot off.
export function drawHeadArt(ctx, mode, flash = 0, { face = 'calm', open = 0, pot = [0, 0] } = {}) {
  ctx.save();
  ctx.scale(FK, FK);
  // (the bill outside the head is outlined with it; over the cheek it keeps its own thin edge)
  const bill = () => {
    ctx.save();
    ctx.translate(...BILL_AT);
    ctx.rotate(open * 0.5);
    ctx.translate(-BILL_AT[0], -BILL_AT[1]);
    drawPiece(ctx, billPiece(true), mode, flash);
    ctx.restore();
    ctx.save();
    ctx.translate(...BILL_AT);
    ctx.rotate(-open * 0.2);
    ctx.translate(-BILL_AT[0], -BILL_AT[1]);
    drawPiece(ctx, billPiece(false), mode, flash);
    ctx.restore();
  };
  drawPiece(ctx, headPiece(face, Boolean(pot?.[2])), mode, flash);
  bill();
  if (pot) {
    // (in the air it takes its strap with it, and turns over about its own middle)
    if (!pot[2]) drawPiece(ctx, strapPiece(), mode, flash);
    ctx.translate(-1, -2 - pot[0] - 20);
    ctx.rotate(-0.12 + pot[1]);
    ctx.translate(0, 20);
    drawPiece(ctx, potPiece(), mode, flash);
  }
  ctx.restore();
}
