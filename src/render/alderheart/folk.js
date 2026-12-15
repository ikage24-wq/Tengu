// Who stayed with her (render/alderheart/): the dormice of the old tree, about the size of one of its lanterns. One keeps
// the festival lanterns, one looks at the moon, one sleeps in a little one's bed, one pats a drum to her humming. Once
// she sleeps, so do they. Every number comes off the clock; `e` is how stirred one is by somebody passing, 0..1.
import { TAU, cr, poly, ell, rgba, lin, rad, piece, clamp, smoothU } from '../bossart/kit.js';
import { at, glow } from '../canopydoor/paint.js';
import { stroke } from '../brambletunnels/folk.js';
import { inked } from './wall.js';

const FUR = ['#ffd49a', '#eaa866', '#b87844', '#5a3222'];
const CREAM = '#fff2dc';

// ---------- The parts (its seat at 0, 0) ----------
const bodyPiece = () => piece('ah:dorm:body', [-12, -18, 12, 5], (P) => {
  for (const s of [-1, 1]) inked(P, ell(s * 4.6, 0.6, 3.2, 1.9), '#f8c0a4', FUR[3], 1.2);
  const b = poly(cr([[-7, 0], [-8, -6], [-5.6, -12], [0, -14], [5.6, -12], [8, -6], [7, 0], [0, 1.6]], true, 6));
  inked(P, b, rad(-2, -9, 13, [[0, FUR[0]], [0.6, FUR[1]], [1, FUR[2]]]), FUR[3], 1.5);
  P.detail(ell(0, -4.6, 4.8, 5.4), CREAM, { clip: b });
}, { lw: 0 });
const backPiece = () => piece('ah:dorm:back', [-12, -30, 12, 4], (P) => {
  for (const s of [-1, 1]) {
    inked(P, ell(s * 6.4, -23, 4.2, 4.4), FUR[1], FUR[3], 1.5);
  }
  const b = poly(cr([[-7.4, 0], [-8.6, -6], [-6, -11], [-8.4, -16], [-5.6, -22], [0, -23.6], [5.6, -22], [8.4, -16], [6, -11], [8.6, -6], [7.4, 0], [0, 1.6]], true, 6));
  inked(P, b, rad(-2, -15, 18, [[0, FUR[0]], [0.6, FUR[1]], [1, FUR[2]]]), FUR[3], 1.5);
  P.stroke(cr([[-5, -10.6], [0, -9.4], [5, -10.6]], false, 5), rgba(FUR[3], 0.35), 1.4, { clip: b });
}, { lw: 0 });
// a full brush of a tail, hanging (its root at 0, 0)
const tailPiece = () => piece('ah:dorm:tail', [-8, -4, 8, 27], (P) => {
  const b = poly(cr([[-2, -1], [-3.4, 5], [-5.4, 12], [-4.8, 19], [0, 23], [4.8, 19], [5.4, 12], [3.4, 5], [2, -1]], true, 5));
  inked(P, b, lin(-5, 0, 5, 0, [[0, FUR[0]], [0.5, FUR[1]], [1, FUR[2]]]), FUR[3], 1.5);
  for (const y of [8, 13, 17.6]) P.stroke(cr([[-4.4, y - 1.4], [0, y + 1], [4.4, y - 1.4]], false, 4), rgba(FUR[3], 0.32), 1.2, { clip: b });
}, { lw: 0 });
// its head (the neck at 0, 0): round ears, cheeks, a dark mask round the eyes as dormice have
const headPiece = () => piece('ah:dorm:head', [-14, -22, 14, 4], (P) => {
  for (const s of [-1, 1]) {
    const E = ell(s * 7.4, -14.4, 4.6, 4.8, s * 0.3);
    inked(P, E, FUR[1], FUR[3], 1.5);
    P.detail(ell(s * 7.5, -14, 2.7, 3, s * 0.3), '#f8b4a0', { clip: E });
  }
  const b = poly(cr([[-8.6, -6], [-8, -11.6], [-4, -15.4], [4, -15.4], [8, -11.6], [8.6, -6], [5.6, -1], [0, 0.4], [-5.6, -1]], true, 6));
  inked(P, b, rad(-2.4, -10, 14, [[0, FUR[0]], [0.65, FUR[1]], [1, FUR[2]]]), FUR[3], 1.5);
  P.detail(ell(0, -3, 5.6, 3.6), CREAM, { clip: b });
  for (const s of [-1, 1]) {
    P.detail(ell(s * 4, -7.4, 3, 2.6, s * 0.2), rgba(FUR[2], 0.65), { clip: b });
    P.detail(ell(s * 6.6, -4, 2, 1.3), 'rgba(255,138,120,0.55)', { clip: b });
  }
  P.detail(ell(0, -5, 1.4, 1), '#6a3038');
  P.stroke(cr([[-1.9, -2.7], [-0.9, -2], [0, -2.9], [0.9, -2], [1.9, -2.7]], false, 4), '#6a3038', 1);
}, { lw: 0 });
const eyesPiece = (shut) => piece(`ah:dorm:eyes${shut}`, [-8, -12, 8, -4], (P) => {
  for (const s of [-1, 1]) {
    if (shut) P.stroke(cr([[s * 4 - 2, -7.8], [s * 4, -6.3], [s * 4 + 2, -7.8]], false, 5), '#3c1e1c', 1.4);
    else {
      P.detail(ell(s * 4, -7.5, 2, 2.3), '#2a1618');
      P.detail(ell(s * 4 - 0.7, -8.4, 0.8, 0.8), '#ffffff');
    }
  }
}, { lw: 0 });
const armPiece = () => piece('ah:dorm:arm', [-4, -3, 4, 10], (P) => {
  inked(P, poly(cr([[-2, 0], [-2.2, 4], [-1.6, 7.4], [1.6, 7.4], [2.2, 4], [2, 0], [0, -1.4]], true, 5)), lin(0, 0, 0, 8, [[0, FUR[1]], [0.7, FUR[1]], [1, '#f8c0a4']]), FUR[3], 1.2);
}, { lw: 0 });
// its nightcap, the same cloth as the first bed's blanket
const capPiece = () => piece('ah:dorm:cap', [-12, -30, 16, -8], (P) => {
  const b = poly(cr([[-7, -12.4], [-5, -18], [1, -22], [8, -20.4], [11.4, -14.6], [8.6, -15], [7, -12.4], [0, -13.8]], true, 5));
  inked(P, b, lin(0, -22, 0, -12, [[0, '#b4a4e0'], [1, '#7864ac']]), '#3c2c54', 1.4);
  P.stroke(cr([[-7.4, -12.6], [0, -14.4], [7.4, -12.6]], false, 5), '#3c2c54', 5);
  P.stroke(cr([[-7.4, -12.6], [0, -14.4], [7.4, -12.6]], false, 5), '#fff4e4', 2.8);
  inked(P, ell(11.4, -12.8, 2.3, 2.3), '#fff4e4', '#3c2c54', 1.1);
}, { lw: 0 });

const breath = (time, seed) => Math.sin(time * 1.5 + seed);
const blink = (time, seed) => (time * 0.27 + seed) % 1 > 0.965;
// a sleeper's bubble at its nose
function bubble(ctx, x, y, k) {
  if (k < 0.05) return;
  const r = 0.6 + 3 * k;
  ctx.fillStyle = 'rgba(226,236,255,0.45)';
  ctx.strokeStyle = 'rgba(96,110,160,0.9)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(x + r * 0.7, y + r * 0.2, r, 0, TAU);
  ctx.fill();
  ctx.stroke();
}
function head(ctx, time, seed, { x = 0, y = 0, r = 0, shut = false, cap = false, sleep = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  at(ctx, headPiece(), 0, 0);
  at(ctx, eyesPiece(shut || blink(time, seed) ? 1 : 0), 0, 0);
  if (cap) at(ctx, capPiece(), 0, 0);
  if (sleep) bubble(ctx, 1.4, -4.6, sleep * (0.5 + 0.5 * breath(time, seed)));
  ctx.restore();
}

// ---------- The lamplighter, sitting on the string at x, y ----------
// `joy` 0..1 a lantern lighting just now; `calm` 0..1 she's asleep; `dir` the lantern it's minding
export function drawLamper(ctx, x, y, time, { e = 0, joy = 0, calm = 0, dir = -1 } = {}) {
  const b = breath(time, 1);
  const hop = joy * Math.abs(Math.sin(time * 7)) * 3;
  const nod = calm * (0.2 + 0.03 * b);
  ctx.save();
  ctx.translate(x, y - hop);
  ctx.rotate(0.05 * Math.sin(time * 0.8) * (1 - joy));
  at(ctx, tailPiece(), 4, -1, -0.16 + 0.12 * Math.sin(time * 1.3) + 0.3 * joy * Math.sin(time * 9));
  at(ctx, bodyPiece(), 0, 0, 0, 1 + 0.015 * b, 1 + 0.03 * b);
  // its taper: up to a lantern, waved when one lights, laid in its lap asleep
  const up = (1 - calm) * (1.9 + 0.1 * Math.sin(time * 1.1) + 0.5 * joy * Math.sin(time * 8));
  ctx.save();
  ctx.translate(dir * 5.4, -10.4);
  ctx.rotate(-dir * (up + 0.5 * calm));
  stroke(ctx, [[0, 4], [0, 17]], '#4a2a1c', 3);
  stroke(ctx, [[0, 4], [0, 17]], '#e8d0a0', 1.4);
  if (calm < 0.9) {
    const f = (1 - calm) * (0.85 + 0.15 * Math.sin(time * 11));
    glow(ctx, 0, 18, 16, '#ffc860', 0.65 * f);
    ctx.fillStyle = `rgba(255,248,210,${f})`;
    ctx.beginPath();
    ctx.ellipse(0, 18.4, 1.5, 2.4, 0, 0, TAU);
    ctx.fill();
  }
  at(ctx, armPiece(), 0, 0);
  ctx.restore();
  at(ctx, armPiece(), -dir * 5.4, -10.4, -dir * (-0.35 - 2 * joy - 0.5 * e * (1 - calm) * (1 + Math.sin(time * 8))));
  // (a look at the lantern; down at you when you pass)
  const look = (1 - calm) * (1 - joy);
  head(ctx, time, 0.2, { x: 0.8 * dir * look * (1 - e), y: -11.6 + 1.6 * calm, r: dir * (0.16 * look * (1 - e)) + nod, shut: calm > 0.5 || joy > 0.6, sleep: calm });
  ctx.restore();
}
// ---------- The one on the lip of the knothole, its back to us, at the moon ----------
export function drawGazer(ctx, x, y, time, calm) {
  const b = breath(time, 3);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.05 * Math.sin(time * 0.5) + 0.09 * calm);
  at(ctx, backPiece(), 0, 0, 0, 1 + 0.012 * b, 1 + 0.025 * b - 0.05 * calm);
  at(ctx, tailPiece(), 0, -1, 0.2 * Math.sin(time * (1.1 - 0.5 * 0)) * (1 - 0.7 * calm));
  ctx.restore();
}
// ---------- The one in the bed (drawn between the bed and its blanket; x, y the bed's floor) ----------
export function drawSleeper(ctx, x, y, time, e) {
  const up = smoothU(clamp(e * 1.9 - 0.5, 0, 1));
  head(ctx, time, 0.7, { x: x - 8 + 2 * up, y: y - 5 - 5 * up + 0.4 * breath(time, 5) * (1 - up), r: -0.34 * (1 - up), shut: up < 0.5, cap: true, sleep: 1 - up });
}
// ---------- The drummer (behind its drum; x, y the bed's floor) ----------
export function drawDrummer(ctx, x, y, time, { e = 0, calm = 0 } = {}) {
  // (slow, soft: one paw, the other, a rest; quicker with somebody to hear)
  const beat = (time * 0.62) % 1;
  const hit = (u0) => (1 - calm) * Math.max(0, Math.sin(clamp((beat - u0) / 0.2, 0, 1) * Math.PI)) * (0.8 + 0.4 * e);
  const [l, r] = [hit(0.02), hit(0.3)];
  head(ctx, time, 0.45, { x: x + 1, y: y - 12.4 + 0.8 * (l + r) + 1.4 * calm, r: 0.07 * (l - r) + 0.18 * calm, shut: calm > 0.5, sleep: calm });
  return (ctx2, toy) => {
    toy();
    for (const [s, k] of [[-1, l], [1, r]]) at(ctx2, armPiece(), x + 1 + s * 7.4, y - 12 - 2.4 * k, s * 0.75);
  };
}
