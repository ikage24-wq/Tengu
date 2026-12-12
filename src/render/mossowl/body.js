// The Moss Owlet's body (2026-12-12, after the player picked its eyes and its sprout): painted with the bosses' fine
// painting kit (render/bossart/kit.js) in the head's own units and light (head.js: FK game px to a unit, one light
// from the upper right, its soft blue-grey ink), so head and body are one drawing. Every piece is drawn seen from the
// side (facing right, three-quarter like its head) and again facing us (`q` 0..1, a few steps between, never
// squeezed): the rig (base.js) turns it round through the front view.
//   body    a round downy egg of rain-cloud fluff, the breast full in front, a pale bib down its front (the face's
//           cream) with soft owl bars, a couple of soft wisps of down at its edge
//   wings   stubby fledgling paddles of down, three soft feather tips at the end, alike on both edges (so a wing
//           seen from either side is the same wing: the turn never swaps one for another)
//   legs    short fluffy down trousers (drawn live, base.js), each ending in a soft cuff over its toes
//   feet    pink toes, three forward and one back, little soft grey claws
//   tail    a little downy stub of three soft feathers
import { cr, poly, ribbon, swell, rgba, mixHex, lin, rad, ell, piece, lerp, clamp } from '../bossart/kit.js';
import { FK, T } from './head.js';

const LWD = 2 / FK;
const D = T.DOWN;
const DI = T.DISC;
export const TOE = { lt: '#ffd8cc', base: '#f4b2a4', sh: '#d98e86', deep: '#a86a6a' };
export const CLAW = '#7b7f98';
const qf = (f, n) => Math.round(clamp(f, 0, 1) * n) / n;
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const mixPts = (A, B, u) => A.map((p, i) => L2(p, B[i], u));

// ---------- The body (units about its middle; y down) ----------
// seen from the side: the breast fuller in front, the back rounding down to the tail; facing us: a round egg
const BODY_SIDE = [[-1, -15.4], [9.6, -14.2], [16.8, -8.6], [20, -0.6], [19.2, 7.2], [14.6, 13.2], [7, 16.6], [-1, 17], [-8.4, 16.2], [-14.6, 12.6], [-18.6, 6.4], [-19.4, -1.2], [-16.4, -8.8], [-9.6, -14.2]];
const BODY_FRONT = [[0, -15.4], [9.6, -14], [16.4, -8.6], [19.2, -0.6], [18.6, 7.4], [14.2, 13.4], [6.6, 16.8], [0, 17.2], [-6.6, 16.8], [-14.2, 13.4], [-18.6, 7.4], [-19.2, -0.6], [-16.4, -8.6], [-9.6, -14]];
export const bodyPts = (q) => cr(mixPts(BODY_SIDE, BODY_FRONT, q), true, 4);
// the bib's middle and size: slid toward the front from the side, in the middle facing us
const bibOf = (q) => ({ x: lerp(7.6, 0, q), y: 3.4, rx: lerp(10.4, 13.2, q), ry: 12.6 });

export function bodyPiece(f = 0) {
  const q = qf(f, 8);
  return piece(`mo:body:${q}`, [-26, -22, 26, 24], (P) => {
    // soft wisps of down at its edge: one at the back by the tail, one under the belly (facing us, one each side)
    const wisp = (x, y, an, l, w) => {
      const d = [Math.cos(an), Math.sin(an)];
      const n = [-d[1], d[0]];
      const tip = [x + d[0] * l + n[0] * l * 0.3, y + d[1] * l + n[1] * l * 0.3];
      return poly(cr([[x - n[0] * w, y - n[1] * w], L2([x, y], tip, 0.5).map((v, k) => v - n[k] * w * 0.45), tip, L2([x, y], tip, 0.55).map((v, k) => v + n[k] * w * 0.7), [x + n[0] * w, y + n[1] * w]], true, 4));
    };
    const wisps = q < 0.5 ? [wisp(-17.4, 9.4, 2.5, 4.6, 2.4), wisp(4, 16, 1.9, 3.4, 2)] : [wisp(-10, 15.6, 2.2, 3.6, 2), wisp(10, 15.6, 0.94, 3.6, 2)];
    const fill = lin(0, -16, 0, 18, [[0, D.lt], [0.5, D.base], [1, mixHex(D.base, D.sh1, 0.45)]]);
    for (const w of wisps) P.add(w, fill);
    const body = poly(bodyPts(q));
    P.add(body, fill);
    // light on the upper front, the back and the belly in soft shade (alike both sides facing us)
    P.glow(body, lerp(9, 0, q), -9, 18, D.hi, 0.7);
    P.band(body, cr([[-12, -12], [-18.4, -3], [-17.6, 7], [-11, 14.2]], false, 4), swell(8, 0.4), rgba(D.sh1, lerp(0.55, 0.34, q)), { blur: 2 });
    if (q > 0) P.band(body, cr([[12, -12], [18.4, -3], [17.6, 7], [11, 14.2]], false, 4), swell(8, 0.4), rgba(D.sh1, 0.34 * q), { blur: 2 });
    P.band(body, cr([[-12, 15], [0, 17.6], [12, 15]], false, 3), swell(4.6, 0.3), rgba(D.sh2, 0.36), { blur: 1.6 });
    // fine down: soft barred marks on its back and sides
    const marks = q < 0.5 ? [[-14, -4], [-15.6, 2.6], [-12.6, 8.6], [-8.6, -9.6], [-10.4, -2]] : [[-14.6, -2], [-13, 6], [14.6, -2], [13, 6]];
    for (const [x, y] of marks) P.stroke(cr([[x - 1.8, y], [x, y + 0.9], [x + 1.8, y]], false, 3), rgba(D.sh2, 0.34), 0.55, { clip: body, blur: 0.2 });
    // the bib: the face's cream down its front, its edge soft (the grey down running into it)
    const B = bibOf(q);
    const bib = ell(B.x, B.y, B.rx, B.ry);
    P.detail(bib, lin(B.x, B.y - B.ry, B.x, B.y + B.ry, [[0, DI.lt], [0.6, DI.base], [1, DI.sh]]), { clip: body, blur: 1.4 });
    P.detail(ell(B.x + B.rx * 0.25, B.y - B.ry * 0.4, B.rx * 0.6, B.ry * 0.45), rgba('#ffffff', 0.5), { clip: body, blur: 1.6 });
    // soft owl bars across it: little soft chevrons in rows, smaller toward the bib's edge
    for (const [row, y] of [[0, -3.4], [1, 1.8], [2, 7], [3, 11.6]]) {
      const n = row % 2 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0 : i / (n - 1) - 0.5;
        const sx = B.rx * (row % 2 ? 1.04 : 0.62);
        const x = B.x + u * sx;
        const k = 1 - Math.abs(u) * 0.5;
        P.stroke(cr([[x - 1.6 * k, y - 0.5], [x, y + 0.7 * k], [x + 1.6 * k, y - 0.5]], false, 3), rgba(D.sh1, 0.55), 0.6, { clip: bib, blur: 0.15 });
      }
    }
  }, { out: T.out, lw: LWD });
}

// ---------- A wing: a downy leaf of a wing lying flat on its side, along +x from its root (at the shoulder) ----------
// open 0 (folded: a slim leaf, a soft feather point to each side near its tip, the long point at the end) .. 1 (spread:
// wider, its feathers fanned); far: the wing on its far side, in shade. Alike on both edges, so a wing seen from either
// side is the same wing: the turn never swaps one for another.
export function wingPiece(side = 'N', open = 0, f = 0) {
  const o = qf(open, 3);
  const q = qf(f, 4);
  const far = side === 'F' && q < 1;
  return piece(`mo:wing:${side}:${o}:${q}`, [-6, -16, 34, 16], (P) => {
    // (a chick's stubby wing folded, a longer fan spread)
    const L = lerp(19, 25, o);
    const W = lerp(6.6, 9.2, o);
    const fan = lerp(0.68, 0.95, o);
    const half = [[0.6, -W * 0.82], [L * 0.38, -W], [L * 0.66, -W * 0.8], [L * 0.8, -W * fan], [L * 0.79, -W * 0.46], [L * 0.9, -W * 0.36]];
    const pts = [[-1.8, 0], ...half, [L, 0], ...half.map(([x, y]) => [x, -y]).reverse()];
    const shape = poly(cr(pts, true, 3));
    // (its feathers a shade deeper than the down of its sides, so a wing folded on its flank reads as a wing)
    const C0 = far ? mixHex(D.sh1, D.sh2, 0.5) : D.sh1;
    const C1 = far ? D.sh2 : mixHex(D.sh1, D.sh2, 0.7);
    P.add(shape, lin(0, 0, L, 0, [[0, far ? D.sh1 : mixHex(D.base, D.sh1, 0.3)], [0.5, C0], [1, C1]]));
    // lit down its middle, soft shade along both edges
    P.detail(poly(ribbon([[2, 0], [L * 0.5, 0], [L * 0.9, 0]], swell(W * 0.7, 0.3), { n: 6 })), rgba(D.hi, far ? 0.12 : 0.24), { clip: shape, blur: 1.2 });
    for (const s of [-1, 1]) P.detail(poly(ribbon([[3, s * W * 0.95], [L * 0.45, s * W * 1.08], [L * 0.8, s * W * 0.75]], swell(2.2, 0.2), { n: 6 })), rgba(D.sh2, far ? 0.3 : 0.36), { clip: shape, blur: 0.9 });
    // the coverts: a soft paler patch near the root, its edge a soft scallop; the flight feathers' soft lines to the
    // points; one pale soft bar across them
    P.detail(poly(cr([[-2, -W], [L * 0.34, -W], [L * 0.42, -W * 0.4], [L * 0.38, 0], [L * 0.42, W * 0.4], [L * 0.34, W], [-2, W]], true, 3)), rgba(D.hi, far ? 0.08 : 0.14), { clip: shape, blur: 0.6 });
    for (const s of [-1, 1]) P.stroke(cr([[L * 0.46, s * W * 0.32], [L * 0.66, s * W * 0.4], [L * 0.79, s * W * 0.46]], false, 3), rgba(D.sh2, far ? 0.4 : 0.5), 0.5, { clip: shape, blur: 0.1 });
    P.stroke([[L * 0.5, 0], [L * 0.93, 0]], rgba(D.sh2, far ? 0.3 : 0.4), 0.45, { clip: shape, blur: 0.1 });
    P.detail(poly(ribbon(cr([[L * 0.6, -W * 1.1], [L * 0.64, 0], [L * 0.6, W * 1.1]], false, 3), swell(1.4, 0.4), { n: 4 })), rgba(D.lt, far ? 0.18 : 0.32), { clip: shape, blur: 0.5 });
  }, { out: T.out, lw: LWD });
}

// ---------- The tail: a little downy stub of three soft feathers, along +x from its root ----------
export function tailPiece() {
  return piece('mo:tail', [-4, -10, 16, 10], (P) => {
    const tip = (an, l) => [Math.cos(an) * l, Math.sin(an) * l];
    const pts = [[0, -3.6], tip(-0.36, 6.4), tip(-0.2, 7.8), tip(-0.06, 7.2), tip(0, 8.4), tip(0.06, 7.2), tip(0.2, 7.8), tip(0.36, 6.4), [0, 3.6]];
    const shape = poly(cr(pts, true, 4));
    P.add(shape, lin(0, 0, 10, 0, [[0, D.base], [1, D.sh1]]));
    P.detail(poly(ribbon([[1, 0], [7, 0]], swell(2.6, 0.2), { n: 4 })), rgba(D.hi, 0.4), { clip: shape, blur: 0.8 });
    P.stroke([[3, -1], [8.4, -2.2]], rgba(D.sh2, 0.45), 0.45, { clip: shape });
    P.stroke([[3, 1], [8.4, 2.2]], rgba(D.sh2, 0.45), 0.45, { clip: shape });
  }, { out: T.out, lw: LWD });
}

// ---------- A foot: its toes on the ground, the ankle's soft cuff of down over them ----------
// The origin where the leg comes down (the ground just under it at y 0... its sole); seen from the side the toes
// reach forward (+x), one back; facing us the toes come toward us, short and fanned.
export function footPiece(side = 'N', f = 0) {
  const q = qf(f, 4);
  const far = side === 'F' && q < 1;
  return piece(`mo:foot:${side}:${q}`, [-10, -10, 14, 4], (P) => {
    const sole = 0;
    const toe = (x0, x1, w, lift = 0) => poly(cr([[x0, sole - w], [lerp(x0, x1, 0.6), sole - w * 1.05 - lift], [x1, sole - w * 0.6 - lift], [x1 + w * 0.35, sole - w * 0.1], [lerp(x0, x1, 0.6), sole], [x0, sole]], true, 3));
    const toes = q < 0.5
      ? [toe(-1, 7.6, 2.9), toe(-1, 5.8, 2.5, 0.7), toe(1, -4.8, 2.4)]
      : [toe(-1.8, -5, 2.6), toe(-1.2, 1.6, 2.9), toe(1.8, 5, 2.6)];
    const fill = lin(0, -3, 0, 0, [[0, far ? TOE.base : TOE.lt], [1, far ? TOE.sh : TOE.base]]);
    for (const t of toes) P.add(t, fill);
    // little soft claws at the toes' ends
    const claws = q < 0.5 ? [[7.4 + 0.6, sole - 0.9, 1], [5.6 + 0.6, sole - 1.2, 1], [-5 - 0.6, sole - 0.9, -1]] : [[-4.8, sole - 0.6, -1], [1.6, sole - 0.4, 1], [4.8, sole - 0.6, 1]];
    for (const [x, y, s] of claws) P.detail(poly(cr([[x - s * 1, y - 0.9], [x + s * 0.9, y - 0.2], [x - s * 0.2, y + 0.7]], true, 3)), CLAW);
    // the cuff: soft down over the top of the toes, where the leg's down ends
    const cuff = poly(cr([[-3.4, sole - 2.2], [-3, sole - 4.6], [0, sole - 5.6], [3, sole - 4.6], [3.6, sole - 2.2], [2.2, sole - 1.6], [0.4, sole - 2.4], [-1.6, sole - 1.6]], true, 3));
    P.add(cuff, lin(0, sole - 5.6, 0, sole - 1.6, [[0, far ? D.base : DI.lt], [1, far ? D.sh1 : D.lt]]));
    P.detail(ell(0.6, sole - 4.2, 1.8, 1), rgba('#ffffff', far ? 0.2 : 0.5), { clip: cuff, blur: 0.5 });
  }, { out: T.out, lw: LWD });
}

// ---------- A leg: a short soft tube of down from the hip (under the body) to the ankle, drawn live ----------
// (in the rig's px; its outline in the line pass, its fill in the fill pass, so it joins the body and the cuff
// without a line between them)
export function drawLeg(ctx, mode, hip, ankle, far, flash = 0) {
  const w0 = 6.6 * FK;
  const w1 = 5.2 * FK;
  const pts = ribbon([hip, L2(hip, ankle, 0.5), ankle], (u) => lerp(w0, w1, u), { n: 4 });
  const p = poly(cr(pts, true, 3));
  if (mode === 'line') {
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2;
    ctx.strokeStyle = T.out;
    ctx.stroke(p);
    return;
  }
  const dx = ankle[0] - hip[0];
  const dy = ankle[1] - hip[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  const g = ctx.createLinearGradient(ankle[0] - nx * w0 * 0.6, ankle[1] - ny * w0 * 0.6, ankle[0] + nx * w0 * 0.6, ankle[1] + ny * w0 * 0.6);
  const c0 = far ? D.base : D.lt;
  const c1 = far ? D.sh1 : D.base;
  const fl = (c) => (flash > 0 ? mixHex(c, '#ffffff', flash) : c);
  g.addColorStop(0, fl(c1));
  g.addColorStop(0.6, fl(c0));
  g.addColorStop(1, fl(c1));
  ctx.fillStyle = g;
  ctx.fill(p);
}
