// The Mushroom Jelly's cap and face (2026-12-15, a new monster for Rootwood Hollow's Canopy Door in the Toadstool's
// slot): painted with the bosses' fine painting kit (render/bossart/kit.js), turned a little to us so both eyes show;
// its eyes offered as styles on a switch (EYE_STYLES) for the player to pick from.
// Who it is: a jellyfish that grew in the wood instead of the sea, so its bell is a mushroom's cap. It drifts about half
// asleep, glowing like a night-light, and golden spores fall off it wherever it goes.
// Its design units: 1 unit = FK game px; the middle of the brim at the origin, y down, facing right (+x); lit from
// inside (the brim glows) and from the upper right. The rig draws it on the bell, squeezed with each pulse (base.js).
import { cr, poly, ribbon, swell, rgba, mixHex, lin, rad, ell, piece, drawPiece, clamp } from '../bossart/kit.js';
import { eyeGeom, irisAt } from '../bossart/face.js';

export const FK = 0.56;
const LWD = 2 / FK;
export const T = {
  out: '#694a80',
  CAP: { hi: '#c9bdff', top: '#8d82ea', mid: '#b68df0', low: '#ee9fdc', rim: '#ffc6d2', glow: '#fff0d6', sh: '#6c5fce' },
  SPOT: { base: '#fff6e0', sh: '#ffd9c4' },
  BLUSH: '#ff7fa6',
  MOUTH: { line: '#7c3f6c', inside: '#a8406e', tongue: '#ff9cb2' },
  WHITE: '#fffdfb',
  LASH: '#4b2c5c',
};

export const EYE_STYLES = {
  A: { label: 'A  dreamy: half asleep, raspberry melting into gold' },
  B: { label: 'B  wonder: wide open sea-glass, a tiny mushroom shining in them' },
  C: { label: 'C  shy: big honey eyes, looking up from under the cap' },
};
export const EYE = { style: 'B' }; // (the player's pick, 2026-12-15)
const IRIS = {
  A: { ring: '#5a1d50', dk: '#8a2a66', mid: '#cf4b86', base: '#ff8f8a', lt: '#ffe29a' },
  B: { ring: '#173f5c', dk: '#1f5f7c', mid: '#2f93a2', base: '#6fd6c6', lt: '#dcffe6' },
  C: { ring: '#5c3418', dk: '#85501c', mid: '#c98226', base: '#f5b942', lt: '#fff2a8' },
};
const STY = {
  A: { k: [1.1, 1.06], ir: [0.76, 0.8], lid: 0.2, pupil: 0.36, roll: 0.3 },
  B: { k: [1.04, 1.1], ir: [0.66, 0.68], lid: 0, pupil: 0.36, roll: 0.36 },
  C: { k: [1.06, 1.06], ir: [0.72, 0.74], lid: 0.08, pupil: 0.46, roll: 0.5 },
};
const EYES = [{ x: 2.4, y: -7, w: 9.8, h: 10.8, o: -1 }, { x: 18.4, y: -7.6, w: 6.8, h: 10, o: 1 }];

function eye(P, clip, sp, e) {
  const S = STY[EYE.style] ?? STY.A;
  const IR = IRIS[EYE.style] ?? IRIS.A;
  const w = e.w * 0.5;
  if (sp.joy) {
    P.stroke(cr([[e.x - w, e.y + 2.2], [e.x - w * 0.55, e.y - 1.2], [e.x, e.y - 2.4], [e.x + w * 0.55, e.y - 1.2], [e.x + w, e.y + 2.2]], false, 5), T.LASH, 1.6, { clip });
    return;
  }
  if (sp.tight) {
    const d = -e.o;
    P.stroke(cr([[e.x - d * w, e.y - 2.4], [e.x + d * w * 0.8, e.y + 0.6], [e.x - d * w, e.y + 3.2]], false, 2), T.LASH, 1.5, { clip });
    return;
  }
  if ((sp.close ?? 0) > 0.9) {
    P.stroke(cr([[e.x - w, e.y + 0.6], [e.x - w * 0.5, e.y + 2.6], [e.x, e.y + 3.2], [e.x + w * 0.5, e.y + 2.6], [e.x + w, e.y + 0.6]], false, 5), T.LASH, 1.5, { clip });
    // (two soft lashes at its outer corner)
    P.stroke([[e.x + e.o * w * 0.9, e.y + 1], [e.x + e.o * (w + 1.8), e.y + 2.4]], T.LASH, 1, { clip });
    return;
  }
  const g = eyeGeom('round', e.x, e.y, e.w * S.k[0], e.h * S.k[1], e.o, { lid: clamp((sp.wide ? 0 : S.lid) + (sp.lid ?? 0), 0, 0.95), close: 0, bot: sp.bot ?? 0 });
  const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
  const W = [clip, open];
  P.detail(open, lin(0, e.y - e.h / 2, 0, e.y + e.h / 2, [[0, mixHex(T.WHITE, '#cfa8dc', 0.55)], [1, T.WHITE]]), { clip });
  const ia = irisAt(g, { look: (sp.look ?? [0, 0]).map((v) => v * S.roll) }, { r: S.ir, drop: 0.06 });
  const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
  const WI = [...W, iris];
  P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.4, IR.mid], [0.76, IR.base], [1, IR.lt]]), { clip: W });
  P.detail(ell(ia.x, ia.y + ia.ry * 0.58, ia.rx * 0.72, ia.ry * 0.34), rgba(IR.lt, 0.7), { clip: WI, blur: 0.8 });
  P.detail(ell(ia.x, ia.y, ia.rx * S.pupil, ia.ry * S.pupil), rgba(IR.ring, 0.92), { clip: WI, blur: 0.5 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: IR.ring, slw: 0.7 });
  P.detail(poly(ribbon(g.top, () => e.h * 0.2, { n: 1 })), rgba(IR.ring, 0.3), { clip: W, blur: 0.7 });
  const gx = ia.x + ia.rx * 0.26;
  const gy = ia.y - ia.ry * (EYE.style === 'A' && !sp.wide ? 0.2 : 0.34);
  if (EYE.style === 'B') {
    // (the light in them a little mushroom)
    const r = ia.ry * 0.36;
    P.detail(poly(cr([[gx - r, gy + r * 0.1], [gx - r * 0.7, gy - r * 0.7], [gx, gy - r], [gx + r * 0.7, gy - r * 0.7], [gx + r, gy + r * 0.1], [gx, gy + r * 0.25]], true, 4)), '#ffffff', { clip: W });
    P.detail(ell(gx, gy + r * 0.55, r * 0.34, r * 0.5), '#ffffff', { clip: W });
  } else P.detail(ell(gx, gy, ia.rx * 0.32, ia.ry * 0.26, -0.3), '#ffffff', { clip: W });
  P.detail(ell(ia.x - ia.rx * 0.4, ia.y + ia.ry * 0.46, ia.rx * 0.17, ia.rx * 0.17), rgba('#ffffff', 0.92), { clip: W });
  P.detail(poly(ribbon(g.top, (u) => 0.7 + Math.sin(u * Math.PI) * 0.9, { n: 3, caps: false })), T.LASH);
  const c = g.top.reduce((q, p) => ((p[0] - q[0]) * e.o > 0 ? p : q));
  P.stroke([[c[0], c[1]], [c[0] + e.o * 2, c[1] - 0.9]], T.LASH, 1.1, { clip });
}

// Its expressions: the eyes, the mouth (smile, o, wobble, yawn, puff), blush.
const EXPR = {
  calm: { eye: { look: [0.2, 0.1] }, mouth: 'smile' },
  blink: { eye: { close: 1 }, mouth: 'smile' },
  happy: { eye: { joy: 1 }, mouth: 'open', blush: 1.2 },
  up: { eye: { look: [0.1, -0.8], wide: 1 }, mouth: 'o' },
  puff: { eye: { tight: 1 }, mouth: 'puff', blush: 1.5 },
  blow: { eye: { close: 1 }, mouth: 'o', blush: 1.2 },
  yawn: { eye: { close: 1 }, mouth: 'yawn' },
  set: { eye: { look: [0.6, 0.1], lid: 0.06 }, mouth: 'flat' },
  ouch: { eye: { tight: 1 }, mouth: 'wobble' },
  down: { eye: { look: [0.5, 0.75], lid: 0.12 }, mouth: 'smile' },
  shy: { eye: { look: [-0.7, 0.3], lid: 0.1 }, mouth: 'wobble', blush: 1.7 },
  drowsy: { eye: { look: [0.1, 0.5], lid: 0.3, bot: 0.12 }, mouth: 'smile' },
  sleep: { eye: { close: 1 }, mouth: 'puff' },
  tickle: { eye: { look: [0.8, 0.2], wide: 1 }, mouth: 'wobble', blush: 1.2 },
  ahh: { eye: { close: 1 }, mouth: 'yawn', blush: 1.2 },
  choo: { eye: { tight: 1 }, mouth: 'open', blush: 1.6 },
};
export const FACES = Object.keys(EXPR);
function mouth(P, clip, kind) {
  const M = T.MOUTH;
  const [x, y] = [12.2, -0.8];
  if (kind === 'smile') P.stroke(cr([[x - 2.2, y - 0.5], [x - 1.1, y + 0.6], [x, y - 0.1], [x + 1, y + 0.6], [x + 1.9, y - 0.5]], false, 5), M.line, 1, { clip });
  else if (kind === 'flat') P.stroke([[x - 1.6, y], [x + 1.4, y]], M.line, 1, { clip });
  else if (kind === 'wobble') P.stroke(cr([[x - 2, y + 0.5], [x - 1, y - 0.4], [x, y + 0.4], [x + 1, y - 0.4], [x + 1.9, y + 0.5]], false, 5), M.line, 1, { clip });
  else {
    const [rx, ry] = { o: [1.3, 1.5], puff: [0.9, 0.8], yawn: [2.2, 2.6], open: [2.2, 1.8] }[kind];
    const m = kind === 'open' ? poly(cr([[x - rx, y - 0.8], [x, y - 0.5], [x + rx, y - 0.8], [x + rx * 0.6, y + ry * 0.8], [x - rx * 0.6, y + ry * 0.8]], true, 5)) : ell(x, y, rx, ry);
    P.detail(m, M.inside, { clip, stroke: M.line, slw: 0.8 });
    if (kind !== 'puff' && kind !== 'o') P.detail(ell(x, y + ry * 0.55, rx * 0.7, ry * 0.5), M.tongue, { clip: [clip, m] });
  }
}

export function capPiece(name = 'calm') {
  const ex = EXPR[name] ?? EXPR.calm;
  return piece(`mj:cap:${EYE.style}:${name}`, [-36, -38, 36, 12], (P) => {
    const { CAP, SPOT } = T;
    // the cap: a plump dome a little taller at the back, its brim rolled soft and dipping toward us
    const cap = poly(cr([[-31, -1.6], [-27.4, -9.4], [-23.6, -19], [-14.6, -28.4], [-3, -32.6], [9, -30.6], [19.2, -23], [25, -12.6], [28.6, -6], [31.4, -0.4], [27, 3.4], [15, 5.2], [0, 6], [-15, 5], [-27, 2.8]], true, 7));
    P.add(cap, lin(0, -32, 0, 6, [[0, CAP.top], [0.36, CAP.mid], [0.7, CAP.low], [0.9, CAP.rim], [1, CAP.glow]]));
    // (the light inside it, strongest low in the middle; its far back cool and deep)
    P.glow(cap, 6, 1, 25, CAP.glow, 0.42);
    P.band(cap, cr([[-10, -32], [-23, -22], [-28, -8], [-25, 3]], false, 5), swell(9, 2), rgba(CAP.sh, 0.5), { blur: 3.2 });
    P.band(cap, cr([[6, -29.4], [16, -24.6], [23, -15.4]], false, 5), swell(4, 0.8), rgba(CAP.hi, 0.95), { blur: 1.3 });
    // its freckles: cream, soft, lying round the dome, each with its own little glow
    for (const [x, y, rx, ry, q] of [[-12.6, -20.4, 5, 3.8, -0.5], [2.6, -25.6, 5.2, 2.8, 0], [14.6, -20.2, 3.4, 2.6, 0.5], [-21.4, -8.4, 2.8, 3.8, 0.12], [-9.6, -9.4, 2.9, 2.5, -0.2], [-4.6, -17.4, 1.7, 1.4, 0]]) {
      P.glow(cap, x, y, rx * 2, SPOT.base, 0.35);
      const s = ell(x, y, rx, ry, q);
      P.detail(s, SPOT.base, { clip: cap });
      P.detail(ell(x - rx * 0.2, y + ry * 0.55, rx * 0.8, ry * 0.4, q), rgba(SPOT.sh, 0.8), { clip: [cap, s], blur: 0.6 });
    }
    // the brim's rolled lip: a pale light along it
    P.band(cap, cr([[-28.6, 0.4], [-15, 3.6], [0, 4.6], [15, 3.8], [29, 1]], false, 5), swell(1.8, 0.8), rgba('#fffaf0', 0.8), { blur: 0.5 });
    const b = ex.blush ?? 0.9;
    P.detail(ell(-3.2, -0.6, 3.6, 1.9, 0.06), rgba(T.BLUSH, 0.5 * b), { clip: cap, blur: 1.1 });
    P.detail(ell(21.6, -1.4, 2.6, 1.8, -0.1), rgba(T.BLUSH, 0.5 * b), { clip: cap, blur: 1.1 });
    for (const e of EYES) eye(P, cap, ex.eye ?? {}, e);
    mouth(P, cap, ex.mouth ?? 'smile');
  }, { out: T.out, lw: LWD });
}
export function drawCap(ctx, mode, flash = 0, face = 'calm') {
  ctx.save();
  ctx.scale(FK, FK);
  drawPiece(ctx, capPiece(face), mode, flash);
  ctx.restore();
}
