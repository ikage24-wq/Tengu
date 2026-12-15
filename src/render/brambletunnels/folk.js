// Who lives in the Bramble Tunnels (render/brambletunnels/): the Sprouts and their cocoons, the three moles at home, the
// two dormice in their leaf. Every number comes off the clock; `e` is how stirred a thing is by someone passing, 0..1.
// (The small lives in the passages, the lanterns, the blossoms and the spores: life.js.)
import { TAU, cr, poly, ell, lin, rad, ribbon, piece, clamp, lerp, smoothU } from '../bossart/kit.js';
import { MOSS, hash, at, glow } from '../canopydoor/paint.js';
import { petalPiece, leafPts, berry, hammockPiece, VINE } from './pieces.js';

export const stroke = (ctx, pts, c, w) => {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};
// shut for a moment every few seconds
const blink = (time, ph) => (time + ph) % 4.3 < 0.16;

// ---------- A Sprout: a round seedling with two leaves on its head ----------
// face: 0 wide awake, 1 glad (eyes shut in arcs, mouth open), 2 fretting
const sproutBody = (face) => piece(`bt:sprout${face}`, [-17, -33, 17, 4], (P) => {
  for (const s of [-1, 1]) P.add(ell(s * 5, 0, 4.6, 3), '#6db654', true, { lw: 1.2 });
  const b = poly(cr([[0, -29], [8, -26], [13.4, -17], [13, -7], [7.6, -1], [0, 0], [-7.6, -1], [-13, -7], [-13.4, -17], [-8, -26]], true, 7));
  P.add(b, rad(-4, -20, 26, [[0, '#e2ffc0'], [0.5, '#a8e684'], [1, '#62b455']]), true, { lw: 1.5 });
  P.detail(ell(-5, -23, 4.4, 2.4, -0.5), 'rgba(255,255,255,0.7)', { clip: b });
  P.detail(ell(0, -4, 8, 4), 'rgba(250,255,220,0.5)', { clip: b, blur: 1 });
  for (const s of [-1, 1]) {
    if (face === 1) P.stroke(cr([[s * 5.2 - 2.4, -13.4], [s * 5.2, -16], [s * 5.2 + 2.4, -13.4]], false, 5), '#28452f', 1.5);
    else {
      P.detail(ell(s * 5.2, -14.4, 2.1, 2.8), '#28452f');
      P.detail(ell(s * 5.2 - 0.7, -15.6, 0.9, 1), '#ffffff');
      if (face === 2) P.stroke([[s * 3.4, -20], [s * 7, -18.6]], '#3c6a3c', 1.2);
    }
    P.detail(ell(s * 8.8, -10.4, 2.5, 1.5), 'rgba(255,138,138,0.65)', { clip: b });
  }
  if (face === 1) P.detail(poly(cr([[-2.8, -11], [0, -10.4], [2.8, -11], [1.6, -7.4], [-1.6, -7.4]], true, 4)), '#a8485a', { stroke: '#28452f', slw: 0.9 });
  else P.stroke(cr(face === 2 ? [[-2, -8.6], [0, -10], [2, -8.6]] : [[-2, -10], [0, -8.6], [2, -10]], false, 4), '#28452f', 1.2);
}, { out: '#2c6a3c', lw: 1.5 });
export const sproutLeaf = () => piece('bt:sproutleaf', [-3, -8, 17, 6], (P) => {
  const l = poly(cr([[0, 0], [4, -4.6], [10, -5.4], [15, -1.6], [10, 2.6], [4, 2.6]], true, 6));
  P.add(l, lin(0, -6, 0, 3, [[0, MOSS[0]], [1, MOSS[2]]]), true, { lw: 1.2 });
  P.stroke(cr([[1, 0], [7, -1.6], [13, -1.6]], false, 4), 'rgba(244,255,214,0.8)', 0.9, { clip: l });
}, { out: '#2c6a3c', lw: 1.2 });
const sproutArm = () => piece('bt:sproutarm', [-3, -3, 10, 4], (P) => P.add(poly(ribbon([[0, 0], [4, 0.6], [7.4, 0]], () => 4.4, { n: 4 })), '#96da76', true, { lw: 1.1 }), { out: '#2c6a3c', lw: 1.1 });
// spin: its leaves whirling like a maple key; wave: an arm up
export function drawSprout(ctx, x, y, time, { face = 0, sx = 1, sy = 1, r = 0, spin = 0, wave = 0, ph = 0, k = 1 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  ctx.scale(sx * k, sy * k);
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * 12, -11);
    ctx.scale(s, 1);
    at(ctx, sproutArm(), 0, 0, s > 0 && wave ? -1.1 + 0.5 * Math.sin(time * 9 + ph) * wave : 0.5 - spin * 1.3 + 0.1 * Math.sin(time * 3 + ph));
    ctx.restore();
  }
  at(ctx, sproutBody(face === 0 && blink(time, ph) ? 1 : face), 0, 0);
  stroke(ctx, [[0, -28], [0, -33]], '#2c6a3c', 3);
  stroke(ctx, [[0, -27], [0, -33]], '#7cc860', 1.5);
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(0, -32.5);
    const turn = spin > 0.02 ? Math.cos(time * 26) * s : s;
    ctx.scale(Math.abs(turn) < 0.12 ? 0.12 * s : turn, 1);
    at(ctx, sproutLeaf(), 0, 0, (spin > 0.02 ? 0 : -0.35) + 0.09 * Math.sin(time * 2.2 + ph + s));
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Granny Sprout, knitting in her rocking chair till all four are back ----------
const chairPiece = (front) => piece(`bt:chair${front ? 1 : 0}`, [-24, -51, 24, 6], (P) => {
  const wood = (y0, y1) => lin(0, y0, 0, y1, [[0, '#d89a60'], [1, '#8e5a34']]);
  if (!front) {
    const b = poly(cr([[-15, -10], [-18, -39], [-12, -46], [0, -48], [12, -46], [18, -39], [15, -10]], true, 5));
    P.add(b, wood(-44, -8), true, { lw: 1.4 });
    P.detail(poly(cr([[0, -32], [-4.6, -37], [-2.4, -40], [0, -38], [2.4, -40], [4.6, -37]], true, 4)), '#6a3e26');
    return;
  }
  for (const s of [-1, 1]) {
    P.add(poly(ribbon([[s * 13, -10], [s * 14, 0]], () => 3.4, { n: 3 })), wood(-10, 0), true, { lw: 1.1 });
    P.add(poly(ribbon([[s * 11, -17], [s * 18, -17.6]], () => 4, { n: 3 })), wood(-19, -14), true, { lw: 1.1 });
  }
  P.add(poly(cr([[-17, -11], [0, -12], [17, -11], [16, -6.6], [0, -6], [-16, -6.6]], true, 4)), wood(-12, -6), true, { lw: 1.3 });
  P.add(poly(ribbon(cr([[-22, -3], [-10, 2], [0, 3], [10, 2], [22, -3]], false, 5), () => 3.6, { n: 1 })), wood(-3, 4), true, { lw: 1.2 });
}, { out: '#4a2a1a', lw: 1.4 });
const shawlPiece = () => piece('bt:shawl', [-18, -20, 18, 4], (P) => {
  const b = poly(cr([[-14, -9], [-8, -9.4], [0, -7.4], [8, -9.4], [14, -9], [13, -2], [5, 1], [0, -2.4], [-5, 1], [-13, -2]], true, 5));
  P.add(b, lin(0, -13, 0, 1, [[0, '#c8a4f0'], [1, '#8a62bc']]), true, { lw: 1.3 });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) P.detail(ell(s * (4 + k * 3.4), -5 + k * 0.6, 1.1, 1), 'rgba(255,244,255,0.8)', { clip: b });
}, { out: '#4a2c6e', lw: 1.3 });
const bunPiece = () => piece('bt:bun', [-13, -9, 13, 6], (P) => {
  // round spectacles
  for (const s of [-1, 1]) P.detail(ell(s * 5.2, 0, 4.4, 4.2), 'rgba(236,250,255,0.35)', { stroke: '#8a5a24', slw: 1.1 });
  P.stroke([[-1, -0.6], [1, -0.6]], '#8a5a24', 1.1);
}, { lw: 0 });
export function drawGranny(ctx, x, y, time, e, glad) {
  // the chair rolls on its rockers: it tips, and goes along as far as it tips
  const a = 0.085 * Math.sin(time * 1.7) * (glad ? 0.4 : 1);
  ctx.save();
  ctx.translate(x + a * 40, y - 3);
  ctx.rotate(a);
  at(ctx, chairPiece(false), 0, 0);
  const hop = glad ? Math.abs(Math.sin(time * 5)) * 5 : 0;
  drawSprout(ctx, 0, -14 - hop, time, { face: glad ? 1 : 0, r: -a * 0.5, wave: glad || e > 0.5 ? 1 : 0, ph: 1.4, k: 0.92 });
  at(ctx, bunPiece(), 0, -27.6 - hop, -a * 0.5);
  at(ctx, shawlPiece(), 0, -7.6 - hop, -a * 0.5);
  at(ctx, chairPiece(true), 0, 0);
  if (!glad) {
    // a long scarf off two clicking needles, down over her knees
    ctx.lineCap = 'round';
    const k = Math.sin(time * 7);
    const sc = cr([[0, -11], [3, -6], [7, 0], [6 + 1.4 * Math.sin(time * 1.7), 7]], false, 5);
    stroke(ctx, sc, '#7a3450', 8.4);
    stroke(ctx, sc, '#ff9fb0', 6);
    ctx.setLineDash([2.4, 4]);
    ctx.lineCap = 'butt';
    stroke(ctx, sc, '#fff0dc', 6);
    ctx.setLineDash([]);
    ctx.lineCap = 'round';
    for (const s of [-1, 1]) stroke(ctx, [[s * 9, -15 - s * k * 1.4], [-s * 3, -10.6 + s * k * 1]], '#5a3a2a', 1.8);
  }
  ctx.restore();
}

// ---------- Its cocoon: hoops of bramble wound round it, each its own piece so each springs away by itself ----------
// (two under its chin, two over its brow, so its face always shows)
const HOOPS = [[-8, 17, 0.16], [-16, 19.5, -0.14], [-37, 17.5, 0.16], [-46, 11.5, -0.24]];
const hoopPiece = (i, front) => piece(`bt:hoop${i}${front ? 'f' : 'b'}`, [-28, -16, 28, 18], (P) => {
  const r = HOOPS[i][1];
  const L = [];
  for (let k = 0; k <= 16; k++) {
    const a = (front ? 0 : Math.PI) + (k / 16) * Math.PI;
    L.push([Math.cos(a) * r, Math.sin(a) * r * 0.34]);
  }
  const b = poly(ribbon(L, (u) => 5 + 0.9 * Math.sin(u * 9 + i), { n: 3 }));
  P.add(b, lin(0, -8, 0, 8, front ? [[0, VINE[0]], [0.5, VINE[1]], [1, VINE[2]]] : [[0, VINE[3]], [1, VINE[2]]]), true, { lw: 1.3 });
  if (!front) return;
  P.stroke(L.slice(2, -2).map(([x, y]) => [x, y - 1.2]), 'rgba(240,255,200,0.65)', 1.1, { clip: b });
  for (const [k, s] of i ? [[4, 1], [11, -1]] : [[11, -1]]) {
    const [x, y] = L[k];
    for (const d of [-0.6, 0.5]) P.detail(poly(leafPts(x, y + s * 2, s * 1.2 + d + (s < 0 ? 0.3 : 0), 0.5)), d < 0 ? VINE[0] : VINE[1], { stroke: VINE[4], slw: 0.9 });
  }
  if (i % 2) berry(P, r * 0.5, r * 0.34 + 4, 0.72, i > 1);
}, { out: VINE[4], lw: 1.3 });
export const JOIN = 1.8; // how long after it's freed a Sprout is in line behind you (render/hollow.js draws it from then on)
export const SMALL = 0.5; // its size there
// (`to`, on screen: its place in that line)
export function drawCocoon(ctx, o, x, y, time, now, to = null) {
  const p = o.done ? 1 : o.progress ?? 0;
  const since = o.done ? Math.max(0, now - (o.doneAt ?? now - 99)) : 0;
  if (o.done && since > JOIN) return;
  // pulled at, the whole of it tugs
  const tug = !o.done && p > 0 ? Math.sin(time * 17) * 1.5 : 0.5 * Math.sin(time * 2.6 + o.x);
  // (the top hoop goes first, the last as it's freed)
  const hoop = (i, front) => {
    const [hy, , tilt] = HOOPS[i];
    const u = clamp(p * 4 - (3 - i), 0, 1);
    const w = o.done ? (i === 0 ? smoothU(clamp(since / 0.6, 0, 1)) : 1) : u * u;
    if (w >= 1) return;
    const d = i % 2 ? 1 : -1;
    ctx.save();
    ctx.globalAlpha *= 1 - w;
    at(ctx, hoopPiece(i, front), x + tug * (0.4 + i * 0.3) + d * w * 22, y + hy - 10 * Math.sin(w * 3) + w * 8, tilt + tug * 0.02 + w * d * 1.3, 1 + w * 0.35);
    ctx.restore();
  };
  if (!o.done) glow(ctx, x, y - 22, 40, '#d4ff9a', 0.3 + 0.1 * Math.sin(time * 2 + o.x));
  for (let i = 0; i < 4; i++) hoop(i, false);
  if (!o.done) drawSprout(ctx, x + tug, y - 6 - Math.abs(Math.sin(time * 5 + o.x)) * (p > 0 ? 1.6 : 0.5), time, { face: p > 0.5 ? 0 : 2, r: tug * 0.02, ph: o.x, wave: p > 0.5 ? 1 : 0 });
  else {
    // two glad hops, then, its leaves whirling like a maple key, a leap into line behind you
    const hop = since < 1.2 ? Math.abs(Math.sin((since / 0.6) * Math.PI)) : 0;
    const land = since < 1.2 ? (1 - hop) * Math.min(1, since * 8) : 0;
    const f = smoothU(clamp((since - 1.2) / (JOIN - 1.2), 0, 1));
    const spin = clamp((since - 0.9) / 0.4, 0, 1);
    ctx.save();
    const fx = lerp(x, to?.x ?? x, f);
    const fy = lerp(y, to?.y ?? y, f) - hop * 20 - Math.sin(f * Math.PI) * 46;
    if (f > 0) for (let k = 0; k < 8; k++) {
      const u = (time * 1.1 + k / 8) % 1;
      glow(ctx, fx + Math.sin(k * 2.4 + u * 4) * (6 + u * 12), fy + 4 + u * 44, 3.4, '#e6ffb0', (1 - u) * 0.9);
    }
    drawSprout(ctx, fx, fy, time, { face: 1, spin, wave: 1, sx: 1 + land * 0.06, sy: 1 - land * 0.07, r: Math.sin(f * Math.PI) * 0.3 * Math.sign(fx - x), ph: o.x, k: lerp(1, SMALL, f) });
    ctx.restore();
    // petals and leaves let go all round
    if (since < 1.5) for (let k = 0; k < 11; k++) {
      const u = since / 1.5;
      const out = 1 - (1 - u) ** 2;
      const a = (k / 11) * TAU + 0.3;
      ctx.save();
      ctx.globalAlpha *= 1 - u * u;
      at(ctx, k % 3 ? petalPiece() : sproutLeaf(), x + Math.cos(a) * (14 + 44 * out), y - 26 + Math.sin(a) * 30 * out + 34 * u * u, a + u * 5, 0.75);
      ctx.restore();
    }
  }
  for (let i = 0; i < 4; i++) hoop(i, true);
}

// ---------- Moles ----------
const FUR = ['#a48c98', '#7c6676', '#584656', '#33263a'];
// hat: 0 nightcap, 1 kerchief, 2 candle hat
const moleHead = (awake, hat) => piece(`bt:molehead${awake}${hat}`, [-26, -42, 26, 6], (P) => {
  if (hat === 0) {
    P.add(poly(cr([[-12, -22], [-5, -33], [7, -37], [19, -32], [22, -22], [17, -22], [13, -26], [12, -20]], true, 6)), lin(0, -36, 0, -20, [[0, '#a8c4ff'], [1, '#5c78c8']]), true, { lw: 1.4 });
    P.add(ell(20, -19, 4, 4), '#fff4d6', true, { lw: 1.1 });
  }
  const h = poly(cr([[0, -28], [10, -25.6], [16, -17], [15.4, -7], [8.6, -0.6], [0, 0.6], [-8.6, -0.6], [-15.4, -7], [-16, -17], [-10, -25.6]], true, 7));
  P.add(h, rad(-4, -20, 28, [[0, FUR[0]], [0.5, FUR[1]], [1, FUR[2]]]), true, { lw: 1.6 });
  P.detail(ell(-5, -23, 5, 2.2, -0.4), 'rgba(255,240,250,0.4)', { clip: h, blur: 0.8 });
  P.detail(ell(0, -8, 10, 6.6), lin(0, -14, 0, -2, [[0, '#ffe6d8'], [1, '#e8b4a8']]), { stroke: 'rgba(80,44,60,0.5)', slw: 1 });
  P.detail(ell(0, -12.4, 4, 3), '#ff8fa6', { stroke: '#8a3450', slw: 1.1 });
  P.detail(ell(-1.2, -13.4, 1.4, 0.9), 'rgba(255,255,255,0.9)');
  P.stroke(cr([[-3, -5.6], [0, -4], [3, -5.6]], false, 4), '#7a3c50', 1.1);
  for (const s of [-1, 1]) {
    if (awake) {
      P.detail(ell(s * 8, -17.4, 1.9, 2.3), '#1e1426');
      P.detail(ell(s * 8 - 0.6, -18.3, 0.8, 0.8), '#ffffff');
    } else P.stroke(cr([[s * 8 - 2.6, -17.4], [s * 8, -15.8], [s * 8 + 2.6, -17.4]], false, 4), '#1e1426', 1.4);
    P.detail(ell(s * 11.6, -11.4, 2.6, 1.6), 'rgba(255,130,150,0.5)', { clip: h });
    for (const d of [-1, 1.4]) P.stroke([[s * 9, -8 + d], [s * 16.6, -9 + d * 2.2]], 'rgba(255,240,245,0.65)', 0.8);
  }
  if (hat === 0) P.add(poly(cr([[-14, -20], [-9, -26.6], [0, -29], [9, -26.6], [14, -20], [9, -22.4], [0, -24], [-9, -22.4]], true, 5)), '#fff4d6', true, { lw: 1.2 });
  else if (hat === 1) {
    const b = poly(cr([[-15.6, -15], [-13, -25], [0, -31.6], [13, -25], [15.6, -15], [10, -21.6], [0, -24], [-10, -21.6]], true, 5));
    P.add(b, lin(0, -31, 0, -16, [[0, '#ff9a8c'], [1, '#d85a68']]), true, { lw: 1.4 });
    for (const [x, y] of [[-8, -25], [0, -27.6], [8, -25], [-12.4, -20], [12.4, -20]]) P.detail(ell(x, y, 1.4, 1.3), '#fff0dc', { clip: b });
  } else {
    P.add(poly(cr([[-16.4, -21], [-11, -29], [0, -32.6], [11, -29], [16.4, -21], [0, -23.4]], true, 5)), lin(0, -32, 0, -21, [[0, '#ffd884'], [1, '#d08a3c']]), true, { lw: 1.4 });
    P.detail(poly([[-2.6, -31], [2.6, -31], [2.2, -38], [-2.2, -38]]), '#fffaf0', { stroke: 'rgba(120,84,60,0.8)', slw: 1 });
  }
}, { out: FUR[3], lw: 1.6 });
const molePaw = () => piece('bt:molepaw', [-5, -5, 13, 6], (P) => {
  P.add(poly(ribbon([[-1, 0], [4, 0]], () => 6, { n: 3 })), FUR[1], true, { lw: 1.2 });
  for (const d of [-2.6, 0, 2.6]) P.add(ell(8.4, d, 2.6, 1.5, d * 0.1), '#ffc2b4', true, { lw: 0.9 });
}, { out: FUR[3], lw: 1.2 });
export function candle(ctx, x, y, time, k = 1) {
  const f = 1 + 0.12 * Math.sin(time * 9 + x) + 0.08 * Math.sin(time * 14.3);
  glow(ctx, x, y - 4, 46 * k, '#ffd58a', 0.5 + 0.06 * Math.sin(time * 9 + x));
  ctx.fillStyle = '#ffb63e';
  ctx.beginPath();
  ctx.ellipse(x + 0.4 * Math.sin(time * 7), y - 4 * k, 2.3 * k, 4.8 * k * f, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff8d8';
  ctx.beginPath();
  ctx.ellipse(x, y - 2.8 * k, 1.2 * k, 2.5 * k * f, 0, 0, TAU);
  ctx.fill();
}

// the bedroom: the bed, whoever's in it, then the quilt rising and falling
const bedPiece = () => piece('bt:bed', [-84, -40, 32, 4], (P) => {
  P.add(poly(cr([[-80, -14], [-30, -16], [22, -14], [23, -4], [-80, -4]], true, 3)), lin(0, -16, 0, -4, [[0, '#8fc4b4'], [1, '#4a8484']]), true, { lw: 1.4 });
  for (const x of [-74, 17]) P.detail(poly([[x - 3, -5], [x + 3, -5], [x + 2, 1], [x - 2, 1]]), '#3e7074', { stroke: '#24444c', slw: 1 });
  P.add(poly(cr([[-76, -13], [-76, -22], [-30, -24], [18, -22], [18, -13]], true, 4)), lin(0, -24, 0, -13, [[0, '#fff8ea'], [1, '#e0ccc0']]), true, { lw: 1.3 });
  P.add(poly(cr([[-74, -20], [-76, -30], [-62, -35], [-40, -33], [-34, -25], [-40, -18], [-60, -17]], true, 6)), lin(0, -35, 0, -17, [[0, '#ffffff'], [1, '#dccff0']]), true, { lw: 1.3 });
}, { out: '#24444c', lw: 1.4 });
const quiltPiece = () => piece('bt:quilt', [-42, -34, 34, 4], (P) => {
  const q = poly(cr([[-36, 0], [-38, -13], [-33, -22], [-16, -27], [4, -24], [20, -16], [27, -8], [28, 0], [14, 2], [-4, 0.6], [-22, 2]], true, 6));
  P.add(q, '#f2a0a8', true, { lw: 1.5 });
  const C = ['#ffd6a0', '#f2a0a8', '#a8d4c8', '#f8ecd4', '#c4a8e0'];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
    const [x, y] = [-40 + i * 12, -28 + j * 8 + i * 1.4];
    P.detail(poly([[x, y], [x + 12, y + 1.4], [x + 12, y + 9.4], [x, y + 8]]), C[(i * 2 + j * 3) % 5], { clip: q, stroke: 'rgba(120,60,90,0.35)', slw: 0.8 });
    if ((i + j) % 3 === 0) P.detail(ell(x + 6, y + 4.7, 1.8, 1.8), 'rgba(255,255,255,0.75)', { clip: q });
  }
  P.stroke(cr([[-37, -14], [-32, -21], [-16, -26], [4, -23], [20, -15]], false, 5), 'rgba(255,255,255,0.65)', 2, { clip: q });
  P.stroke(cr([[-34, -1], [-8, -0.6], [26, -1]], false, 5), 'rgba(110,40,80,0.4)', 4, { clip: q, blur: 1.4 });
}, { out: '#7a3450', lw: 1.5 });
export function drawBedroom(ctx, x, y, time, e) {
  const br = Math.sin(time * 1.5);
  at(ctx, bedPiece(), x, y);
  const up = smoothU(clamp(e * 1.6 - 0.4, 0, 1));
  at(ctx, moleHead(up > 0.5 && !blink(time, 1) ? 1 : 0, 0), x - 46, y - 18 - br * 0.6 - up * 5, -0.22 + up * 0.2 + br * 0.015, 0.92);
  at(ctx, quiltPiece(), x - 8, y - 13, 0, 1, 1 + 0.05 * br + up * 0.05);
  for (const s of [0, 13]) at(ctx, molePaw(), x - 44 + s, y - 22 - br * 0.8 - up * 4, 1.3, 0.8);
  // a bubble at its nose, swelling with each breath out
  if (up < 0.3) {
    const r = 3 + 3 * (0.5 - 0.5 * br);
    ctx.fillStyle = 'rgba(220,240,255,0.55)';
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(x - 46 + r, y - 30 - r * 0.4, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  candle(ctx, x + 64, y - 31, time, 1);
}

// the pantry: the cook, with a mug of something hot
const cookPiece = () => piece('bt:cook', [-19, -32, 19, 4], (P) => {
  for (const s of [-1, 1]) P.add(ell(s * 7, 0, 6.4, 3), '#ffc2b4', true, { lw: 1.2 });
  const b = poly(cr([[-9, -28], [9, -28], [15, -14], [14.6, -3], [8, 0], [-8, 0], [-14.6, -3], [-15, -14]], true, 6));
  P.add(b, lin(-14, 0, 14, 0, [[0, FUR[1]], [0.4, FUR[0]], [1, FUR[2]]]), true, { lw: 1.5 });
  P.detail(poly(cr([[-7, -24], [7, -24], [11, -10], [9.6, -1.6], [-9.6, -1.6], [-11, -10]], true, 5)), '#fff2dc', { stroke: 'rgba(120,80,60,0.6)', slw: 1.1, clip: b });
  P.detail(poly(cr([[0, -8], [-4.4, -13], [-2.4, -16], [0, -14], [2.4, -16], [4.4, -13]], true, 4)), '#f08a98', { clip: b });
}, { out: FUR[3], lw: 1.5 });
const mugPiece = () => piece('bt:mug', [-8, -8, 10, 8], (P) => {
  P.stroke(cr([[4, -3.4], [8, -2.6], [7, 2], [4, 2.6]], false, 4), '#3e6a78', 2.6);
  P.add(poly(cr([[-5, -5], [5, -5], [4.4, 4.4], [-4.4, 4.4]], true, 3)), lin(-5, 0, 5, 0, [[0, '#c8f0ee'], [1, '#78b4c0']]), true, { lw: 1.2 });
  P.detail(ell(0, -5, 4.6, 1.3), '#9a5a34');
}, { out: '#31505e', lw: 1.2 });
const kettlePiece = () => piece('bt:kettle', [-21, -25, 18, 4], (P) => {
  P.stroke(cr([[-9, -12], [-8, -21], [4, -22], [9, -12]], false, 6), '#5a3a2c', 2.6);
  P.add(poly(cr([[-9, -10], [-17, -15], [-19, -13], [-10, -3]], true, 3)), '#c87048', true, { lw: 1.2 });
  P.add(poly(cr([[-11, -4], [-10, -11], [0, -14.6], [10, -11], [12, -4], [9, 1], [-9, 1]], true, 6)), lin(-10, -14, 8, 2, [[0, '#ffc08a'], [0.5, '#d87c50'], [1, '#8e4630']]), true, { lw: 1.4 });
  P.detail(ell(-4, -9, 3.4, 1.8, -0.4), 'rgba(255,250,235,0.8)');
  P.detail(ell(0, -15.4, 2.2, 1.6), '#5a3a2c');
}, { out: '#5a2a1e', lw: 1.4 });
const JARS = [[16, -84, 0], [30, -84, 1], [44, -84, 2], [58, -84, 0], [70, -84, 1], [24, -54, 2], [39, -54, 0], [54, -54, 1], [70, -54, 2]];
const JAM = [['#ffb07a', '#e05a34'], ['#e89ae0', '#8e3c9c'], ['#fff09a', '#e0a82c']];
const jarPiece = (k) => piece(`bt:jar${k}`, [-8, -20, 8, 3], (P) => {
  const b = poly(cr([[-5.4, 0], [-6, -8], [-4.4, -13], [4.4, -13], [6, -8], [5.4, 0]], true, 4));
  P.add(b, 'rgba(230,246,255,0.8)', true, { lw: 1.2 });
  P.detail(poly(cr([[-5, -0.6], [-5.4, -8], [-4.6, -10.4], [4.6, -10.4], [5.4, -8], [5, -0.6]], true, 4)), lin(0, -10, 0, 0, [[0, JAM[k][0]], [1, JAM[k][1]]]), { clip: b });
  P.detail(ell(-2.6, -7, 1.1, 3.4), 'rgba(255,255,255,0.75)');
  P.detail(poly(cr([[-6, -12], [-5, -16.4], [0, -17.6], [5, -16.4], [6, -12], [0, -13]], true, 4)), k === 1 ? '#f8ecd4' : '#f2a0a8', { stroke: 'rgba(90,44,50,0.8)', slw: 1 });
}, { out: '#4a3040', lw: 1.2 });
export function drawPantry(ctx, x, y, time, e) {
  ctx.lineCap = 'round';
  // embers behind the stove's bars, the kettle jiggling on it
  const em = 0.62 + 0.14 * Math.sin(time * 3.1) + 0.1 * Math.sin(time * 5.3);
  ctx.fillStyle = `rgba(255,150,60,${em})`;
  ctx.beginPath();
  ctx.ellipse(x - 54, y - 23, 10.8, 9.2, 0, 0, TAU);
  ctx.fill();
  for (let k = 0; k < 3; k++) {
    const h = 8 + 3 * Math.sin(time * (6 + k) + k * 2);
    ctx.fillStyle = k === 1 ? '#fff0a8' : '#ffcf5e';
    ctx.beginPath();
    ctx.ellipse(x - 60 + k * 6, y - 16 - h * 0.4, 2.3, h * 0.5, 0, 0, TAU);
    ctx.fill();
  }
  for (const d of [-6, 0, 6]) stroke(ctx, [[x - 54 + d, y - 23 - (d ? 7.4 : 9)], [x - 54 + d, y - 23 + (d ? 7.4 : 9)]], '#4a4452', 1.8);
  glow(ctx, x - 54, y - 20, 56, '#ff9a4a', 0.42 * em + 0.1);
  for (let k = 0; k < 6; k++) {
    const u = (time * 0.34 + k / 6) % 1;
    glow(ctx, x - 74 - u * 9 + 5 * Math.sin(u * 6 + k), y - 66 - u * 40, 4 + u * 8, '#fff6ee', 0.55 * Math.sin(Math.PI * u ** 0.7));
  }
  at(ctx, kettlePiece(), x - 54 + 0.4 * Math.sin(time * 31), y - 51, 0.02 * Math.sin(time * 23));
  for (const [jx, jy, k] of JARS) {
    glow(ctx, x + jx, y + jy - 6, 11, JAM[k][0], 0.34 + 0.16 * Math.sin(time * 1.2 + jx));
    at(ctx, jarPiece(k), x + jx, y + jy);
  }
  // now and then a sip; a wave to you
  const T = (time + 2) % 7;
  const sip = T < 1.8 ? Math.sin((T / 1.8) * Math.PI) ** 0.6 : 0;
  const hi = smoothU(clamp(e * 1.5 - 0.3, 0, 1)) * (1 - sip);
  const cx = x + 2;
  at(ctx, cookPiece(), cx, y, 0, 1, 1 + 0.012 * Math.sin(time * 1.9));
  at(ctx, molePaw(), cx + 11, y - 20, lerp(0.9, -1.1 + 0.35 * Math.sin(time * 8), hi));
  at(ctx, moleHead(sip > 0.5 || blink(time, 2) ? 0 : 1, 1), cx, y - 25 + 0.8 * Math.sin(time * 1.9), -0.05 * sip + 0.05 * hi * Math.sin(time * 4));
  const [mx, my] = [cx - 12 + sip * 8, y - 17 - sip * 12];
  at(ctx, mugPiece(), mx, my, sip * 0.5);
  at(ctx, molePaw(), mx - 8, my + 2, 0.1, 0.8);
  for (let k = 0; k < 3; k++) {
    const u = (time * 0.5 + k / 3) % 1;
    glow(ctx, mx + 3 * Math.sin(u * 5 + k), my - 8 - u * 15, 3 + u * 3, '#fff6ee', 0.5 * (1 - u) * Math.min(1, u * 5));
  }
}

// the shed: the clock, and the young one in its heap
const heapPiece = (front) => piece(`bt:heap${front ? 1 : 0}`, [-28, -20, 28, 4], (P) => {
  const b = poly(cr(front ? [[-25, 2], [-19, -6], [-9, -9], [0, -7], [9, -10], [19, -6], [25, 2]] : [[-19, 0], [-13, -13], [0, -17], [13, -13], [19, 0]], true, 6));
  P.add(b, lin(0, -17, 0, 2, front ? [[0, '#c08a5c'], [1, '#7a4c34']] : [[0, '#7a4c34'], [1, '#5c3626']]), true, { lw: 1.5 });
  if (front) for (let k = 0; k < 11; k++) P.detail(ell(-20 + k * 4, -4 + hash(k) * 5, 2 + hash(k + 3) * 1.4, 1.5), k % 2 ? 'rgba(255,226,180,0.5)' : 'rgba(60,28,20,0.4)', { clip: b });
}, { out: '#42241a', lw: 1.5 });
export function drawShed(ctx, x, y, time, e, tx) {
  ctx.lineCap = 'round';
  // its pendulum, its hands going round (a minute is an hour to a mole)
  const a = 0.3 * Math.sin(time * 2.4);
  const [bx, by] = [x - 56 + Math.sin(a) * 25, y - 48 + Math.cos(a) * 25];
  stroke(ctx, [[x - 56, y - 48], [bx, by]], '#e0b070', 1.8);
  ctx.fillStyle = '#ffd87a';
  ctx.strokeStyle = '#8a5a24';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(bx, by, 4, 0, TAU);
  ctx.fill();
  ctx.stroke();
  for (const [sp, l, w] of [[TAU / 60, 7.4, 1.4], [TAU / 720, 4.8, 2]]) stroke(ctx, [[x - 56, y - 75], [x - 56 + Math.sin(time * sp) * l, y - 75 - Math.cos(time * sp) * l]], '#5a3424', w);
  // up for a look every few seconds, and whenever someone's by
  const T = (time + 1.3) % 6.5;
  const own = T < 2.6 ? Math.sin((T / 2.6) * Math.PI) ** 0.45 : 0;
  const up = Math.max(own, smoothU(clamp(e * 1.6 - 0.2, 0, 1)));
  const hx = x - 4;
  at(ctx, heapPiece(false), hx, y);
  if (up > 0.02) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(hx - 30, y - 76, 60, 72);
    ctx.clip();
    const look = clamp((tx - hx) / 120, -1, 1) * e;
    const [mx, my] = [hx + look * 4, y + 24 - up * 29 + 0.6 * Math.sin(time * 3)];
    at(ctx, moleHead(blink(time, 0.4) ? 0 : 1, 2), mx, my, look * 0.1, 0.92);
    candle(ctx, mx + look * 3, my - 35, time, 0.6);
    ctx.restore();
  }
  at(ctx, heapPiece(true), hx, y);
  if (up > 0.3) for (const s of [-1, 1]) at(ctx, molePaw(), hx + s * 13, y - 10 - (up - 0.3) * 2, Math.PI / 2 + s * 0.2, 0.74);
  // crumbs rolling off as it comes
  if (T < 0.7) for (let k = 0; k < 5; k++) {
    const u = T / 0.7;
    ctx.fillStyle = `rgba(140,90,60,${1 - u})`;
    ctx.beginPath();
    ctx.arc(hx + (k - 2) * (5 + u * 9), y - 12 - Math.sin(u * Math.PI) * 9 + u * 8, 1.7, 0, TAU);
    ctx.fill();
  }
}

// ---------- The dormice ----------
const dormousePiece = (awake) => piece(`bt:dormouse${awake}`, [-24, -25, 22, 6], (P) => {
  for (const x of [-14, -1]) {
    P.add(ell(x, -16, 4.8, 5.2), '#e8a05c', true, { lw: 1.2 });
    P.detail(ell(x + 0.4, -15.4, 2.8, 3.2), '#ffc8b8');
  }
  const b = poly(cr([[-20, -4], [-17, -13], [-7, -16.6], [6, -15], [16, -9], [18, 1], [6, 4], [-12, 4]], true, 7));
  P.add(b, lin(0, -17, 0, 4, [[0, '#ffd08e'], [0.6, '#e89c58'], [1, '#b86a3c']]), true, { lw: 1.4 });
  P.detail(ell(-11, -2, 7, 4), '#fff0dc', { clip: b });
  P.detail(ell(-18.6, -5.4, 1.9, 1.5), '#f07a90', { stroke: '#7a3048', slw: 0.8 });
  for (const x of [-14.6, -7]) {
    if (awake) {
      P.detail(ell(x, -7.4, 1.8, 2.2), '#2e1a1e');
      P.detail(ell(x - 0.5, -8.2, 0.7, 0.7), '#ffffff');
    } else P.stroke(cr([[x - 2.2, -7.4], [x, -6], [x + 2.2, -7.4]], false, 4), '#2e1a1e', 1.3);
  }
  P.detail(ell(-5, -3.6, 2, 1.2), 'rgba(255,120,130,0.6)');
}, { out: '#6a3622', lw: 1.4 });
const tailPiece = () => piece('bt:dmtail', [-9, -4, 9, 34], (P) => {
  const t = poly(ribbon([[0, 0], [1, 9], [-2, 19], [1, 29]], (u) => 5 + 8 * Math.sin(Math.PI * u ** 1.3) ** 0.8, { n: 8 }));
  P.add(t, lin(0, 0, 0, 30, [[0, '#d88a4c'], [1, '#ffcf92']]), true, { lw: 1.4 });
  for (let k = 0; k < 7; k++) P.stroke([[-4 + (k % 3) * 4, 6 + k * 3], [-5 + (k % 3) * 4.6, 10 + k * 3]], 'rgba(120,60,30,0.4)', 0.9, { clip: t });
}, { out: '#6a3622', lw: 1.4 });
export function drawHammock(ctx, H, time, e) {
  const a = 0.06 * Math.sin(time * 1.1) + e * 0.07 * Math.sin(time * 3.4);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.translate(H.x, H.y - 56);
  ctx.rotate(a);
  ctx.translate(0, 56);
  for (const s of [-1, 1]) {
    const L = cr([[s * 45, 0], [s * 40, -24], [s * 30, -66]], false, 8);
    stroke(ctx, L, VINE[4], 4);
    stroke(ctx, L, VINE[1], 2.2);
  }
  at(ctx, hammockPiece(false), 0, 0);
  ctx.save();
  ctx.translate(17, 12);
  ctx.scale(-1, 1);
  at(ctx, dormousePiece(0), 0, 0, 0.06, 1, 1 + 0.03 * Math.sin(time * 1.7 + 1.6));
  ctx.restore();
  at(ctx, dormousePiece(e > 0.45 && !blink(time, 3) ? 1 : 0), -14, 13 - e * 2, -0.04, 1, 1 + 0.03 * Math.sin(time * 1.7));
  at(ctx, hammockPiece(true), 0, 0);
  at(ctx, tailPiece(), 36, 9, -0.12 + 0.16 * Math.sin(time * 1.1 - 0.8) + e * 0.2 * Math.sin(time * 5));
  ctx.restore();
}
