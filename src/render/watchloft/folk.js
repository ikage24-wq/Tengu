// Who keeps the watch with her (render/watchloft/): four owlets in acorn-cup helmets, her cadets, each at a post and
// hardly any of them awake; a bat off duty in a sleep mask; a mouse who gets into her bed while she's up. Every number
// comes off the clock; `e` is how stirred one is by somebody passing, 0..1.
import { phase } from '../phase.js';
import { TAU, cr, poly, ell, rgba, lin, rad, piece, clamp, smoothU } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { stroke } from '../brambletunnels/folk.js';
import { inked } from './wall.js';
import { BRASS, NIGHT, star } from './pieces.js';

// ---------- The cadets ----------
const DOWN = ['#e8c8a4', '#c69a78', '#96705c', '#4e342e'];
const owletPiece = () => piece('wl:owlet', [-14, -32, 14, 4], (P) => {
  for (const s of [-1, 1]) for (const d of [-1.8, 1.8]) inked(P, ell(s * 4 + d, 0.4, 1.8, 1.6), '#f0a848', '#7a4a1c', 1);
  // two tufts of down
  for (const s of [-1, 1]) inked(P, poly(cr([[s * 3, -20], [s * 8, -25.4], [s * 11.4, -24.6], [s * 11, -19], [s * 8, -15]], true, 4)), DOWN[1], DOWN[3], 1.4);
  const b = poly(cr([[-8.6, -0.6], [-10.6, -8], [-9.8, -16], [-5.6, -21.4], [0, -22.6], [5.6, -21.4], [9.8, -16], [10.6, -8], [8.6, -0.6], [0, 0.6]], true, 6));
  inked(P, b, rad(-3, -14, 20, [[0, DOWN[0]], [0.6, DOWN[1]], [1, DOWN[2]]]), DOWN[3], 1.6);
  P.detail(poly(cr([[-6, -1], [-6.6, -6], [0, -9], [6.6, -6], [6, -1], [0, 0]], true, 5)), '#fff0dc', { clip: b });
  for (const [x, y] of [[-3, -5.4], [3, -5.4], [0, -2.6]]) P.stroke(cr([[x - 1.8, y - 0.8], [x, y + 0.8], [x + 1.8, y - 0.8]], false, 4), 'rgba(150,112,92,0.8)', 1.1, { clip: b });
  // the neckerchief, a crescent pinned to it
  const k = poly(cr([[-9.6, -9.4], [0, -7.6], [9.6, -9.4], [9, -6.4], [2, -4.4], [0, -1.6], [-2, -4.4], [-9, -6.4]], true, 4));
  inked(P, k, lin(0, -9, 0, -2, [[0, '#8a80dc'], [1, '#5a52a4']]), NIGHT[4], 1.3);
  P.detail(ell(0, -5.8, 1.5, 1.5), BRASS[1], { stroke: BRASS[4], slw: 0.8 });
}, { lw: 0 });
// the round of its face, its beak, and an acorn cup pulled down on top
const facePiece = () => piece('wl:owletface', [-12, -30, 12, -8], (P) => {
  for (const s of [-1, 1]) P.detail(ell(s * 3.9, -14.4, 4.9, 5.1), '#fff0dc', { stroke: 'rgba(150,112,92,0.85)', slw: 1.1 });
  P.detail(ell(0, -14.6, 3, 3.6), '#fff0dc');
  const c = poly(cr([[-8.4, -18.6], [-7.4, -23], [-3.4, -26], [3.4, -26], [7.4, -23], [8.4, -18.6], [0, -17.4]], true, 5));
  inked(P, c, lin(0, -26, 0, -18, [[0, '#b08050'], [1, '#744c34']]), '#3a2420', 1.5);
  for (const [x, y] of [[-5, -20.4], [-1.7, -20], [1.7, -20], [5, -20.4], [-3.4, -22.6], [0, -22.4], [3.4, -22.6]]) P.stroke(cr([[x - 1.5, y - 0.8], [x, y + 0.7], [x + 1.5, y - 0.8]], false, 4), 'rgba(58,36,32,0.65)', 1, { clip: c });
  P.stroke(cr([[0, -25.6], [0.4, -28], [1.8, -29]], false, 4), '#3a2420', 3.2);
  P.stroke(cr([[0, -25.6], [0.4, -28], [1.8, -29]], false, 4), '#a0704a', 1.4);
  P.stroke(cr([[-5, -23.4], [-2, -25]], false, 4), 'rgba(255,236,200,0.6)', 1.5, { clip: c });
}, { lw: 0 });
const beakPiece = () => piece('wl:owletbeak', [-3, -15, 3, -8], (P) => inked(P, poly(cr([[-1.7, -13.4], [1.7, -13.4], [0, -9.8]], true, 4)), '#f4b04c', '#7a4a1c', 1), { lw: 0 });
// its eyes: 0 open (the pupils live), 1 half shut, 2 shut
const eyesPiece = (v) => piece(`wl:owleteyes${v}`, [-9, -20, 9, -9], (P) => {
  for (const s of [-1, 1]) {
    const x = s * 3.9;
    if (v === 2) {
      P.stroke(cr([[x - 2.8, -14.8], [x, -13], [x + 2.8, -14.8]], false, 5), '#4e342e', 1.5);
      continue;
    }
    const b = ell(x, -14.6, 3.5, 3.6);
    P.detail(b, rad(x, -15.4, 4.4, [[0, '#ffe88c'], [1, '#f4ac3c']]), { stroke: '#4e342e', slw: 1.2 });
    if (v === 1) {
      P.detail(ell(x, -13.6, 1.8, 1.9), '#2a1a20', { clip: b });
      P.detail(poly([[x - 5, -20], [x + 5, -20], [x + 5, -14.6], [x - 5, -14.6]]), '#d8ae8c', { clip: b });
      P.stroke([[x - 3.6, -14.6], [x + 3.6, -14.6]], '#4e342e', 1.3);
    }
  }
}, { lw: 0 });
const wingPiece = (s) => piece(`wl:owletwing${s}`, [-9, -3, 9, 15], (P) => {
  const b = poly(cr([[-s * 2, -0.6], [s * 2.4, 0], [s * 4.4, 4.4], [s * 3.6, 9.6], [s * 0.4, 12], [-s * 1.8, 7]], true, 5));
  inked(P, b, lin(0, 0, 0, 12, [[0, DOWN[1]], [1, DOWN[2]]]), DOWN[3], 1.4);
  for (const [a, d] of [[4.4, 7.6], [6.8, 10]]) P.stroke(cr([[s * 3.8, a], [s * 1.4, d], [-s * 0.6, d - 1.4]], false, 4), 'rgba(78,52,46,0.6)', 1, { clip: b });
}, { lw: 0 });
// (eyes shining in the dark: light laid on light, so it never films them over)
export function shine(ctx, x, y, r, a) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, x, y, r, '#c88a18', a);
  ctx.restore();
}
// One, stood on x, y. `lid` 0..1 how far its eyes are shut; `look` where they're looking; `wl`, `wr` its wings lifted;
// `tilt` its head over; `puff` breathing; `dark` how dark the room is (their eyes shine)
export function drawOwlet(ctx, x, y, time, { lid = 0, look = [0, 0], wl = 0, wr = 0, tilt = 0, lean = 0, puff = 0, wide = 0, dark = 0, k = 1, bubble = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  if (lean) ctx.rotate(lean);
  ctx.scale(k * (1 + 0.02 * puff), k * (1 + 0.035 * puff));
  at(ctx, owletPiece(), 0, 0);
  for (const s of [-1, 1]) at(ctx, wingPiece(s), s * 9, -13.6, (s < 0 ? wl : -wr) + s * 0.04);
  ctx.save();
  ctx.translate(look[0] * 0.7, -11 + look[1] * 0.4);
  ctx.rotate(tilt);
  ctx.translate(0, 11);
  at(ctx, facePiece(), 0, 0);
  const v = lid > 0.75 ? 2 : lid > 0.35 ? 1 : 0;
  at(ctx, eyesPiece(v), 0, 0);
  if (v === 0) {
    for (const s of [-1, 1]) {
      const [a, b] = [s * 3.9 + look[0] * 0.9, -14.5 + look[1] * 0.9];
      ctx.fillStyle = '#2a1a20';
      ctx.beginPath();
      ctx.arc(a, b, 1.9 + 0.6 * wide, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(a - 0.7, b - 0.8, 0.75, 0, TAU);
      ctx.fill();
      if (dark > 0.02) shine(ctx, s * 3.9, -14.6, 12, 0.5 * dark);
    }
  }
  at(ctx, beakPiece(), 0, 0);
  // (a bubble at its beak, coming and going with its breath)
  if (bubble > 0.04) {
    const r = 0.6 + 3.4 * bubble;
    ctx.fillStyle = 'rgba(214,232,255,0.45)';
    ctx.strokeStyle = 'rgba(96,120,176,0.9)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(2 + r * 0.8, -10.4 + r * 0.3, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.arc(2 + r * 0.5, -10.6, r * 0.24, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}
export const breath = (time, seed = 0) => Math.sin(time * 1.7 + seed);
const blink = (time, seed) => ((time * 0.31 + seed) % 1 > 0.965 ? 1 : 0);

// The guard on top of her sign: nods off a little at a time, tips, jerks awake; salutes whoever comes by
export function drawSentry(ctx, x, y, time, e, N) {
  const u = (time / 11) % 1;
  const up = smoothU(clamp(e * 2.4 - 0.5, 0, 1));
  // (lights out: wide awake, all of them; first light: gone)
  const awake = Math.max(up, N.dark);
  let lid = clamp((u - 0.22) / 0.3, 0, 1);
  let lean = 0.36 * smoothU(clamp((u - 0.5) / 0.36, 0, 1));
  let start = 0;
  if (u > 0.9) {
    start = Math.sin(clamp((u - 0.9) / 0.07, 0, 1) * Math.PI);
    lean = 0.36 * (1 - smoothU((u - 0.9) / 0.03 > 1 ? 1 : (u - 0.9) / 0.03));
    lid = 0;
  }
  if (N.dawn > 0.5) {
    lid = 1;
    lean = 0.2 + 0.05 * Math.sin(time * 0.8);
    start = 0;
  }
  lid = Math.max(lid * (1 - awake), blink(time, 0.2));
  lean *= 1 - awake;
  const hop = Math.abs(Math.sin(clamp(e * 3 - 1.2, 0, 1) * Math.PI)) * 3 + start * 3;
  const look = up > 0.4 ? [0, 0.2] : [1.4 * Math.sin(time * 0.7) * (1 - lid), 0];
  drawOwlet(ctx, x, y - hop, time, { lid, lean, look, tilt: lean * 0.5, wr: 2.5 * up, wl: 0.3 * start + 0.05, puff: breath(time), wide: Math.max(start, N.dark, up * 0.4), dark: N.dark, k: 1.06, bubble: lid > 0.8 ? 0.5 + 0.5 * Math.sin(time * 1.7) : 0 });
}
// The one at the spyglass: an eye to it, wriggling nearer; looks round at you
export function drawStargazer(ctx, x, y, time, e, N) {
  const up = smoothU(clamp(e * 2.2 - 0.4, 0, 1));
  const wr = 0.5 + 0.5 * Math.sin(time * 0.5);
  const asleep = N.dawn > 0.5 ? 1 - up : 0;
  const sh = Math.sin(time * 9) * clamp(Math.sin(time * 0.6) * 3 - 2, 0, 1);
  drawOwlet(ctx, x + sh * 0.8 - 2.4 * up, y, time, {
    lid: asleep ? 1 : blink(time, 0.55), lean: (0.14 + 0.04 * wr) * (1 - up), tilt: 0.12 * (1 - up), look: up > 0.4 ? [-0.6, 0.8] : [1.5, -0.8],
    wr: 1.15 * (1 - up), wl: 0.1 + 0.3 * up, puff: breath(time, 2), wide: Math.max(up, N.dark * 0.6), dark: N.dark, bubble: asleep ? 0.5 + 0.5 * Math.sin(time * 1.7 + 2) : 0,
  });
}
// The bell-ringer, asleep hugging the rope's end; x, y is where its feet hang. `ring` 0..1: the bell is going
export function drawRinger(ctx, x, y, time, e, N, ring) {
  const up = Math.max(ring, smoothU(clamp(e * 2 - 0.6, 0, 1)) * 0.9, N.dark);
  const b = breath(time, 4);
  drawOwlet(ctx, x, y, time, { lid: up > 0.4 ? blink(time, 0.8) : 1, tilt: -0.22 * (1 - up) + 0.02 * b, look: up > 0.4 ? [ring > 0.2 ? 0 : 1, ring > 0.2 ? -1.4 : 0.4] : [-0.6, 0.6], puff: b, wide: Math.max(ring, N.dark * 0.6), dark: N.dark, wl: -0.5, wr: -0.5, bubble: up > 0.4 ? 0 : 0.5 + 0.5 * Math.sin(time * 1.7 + 4) });
}
// (its wings round the rope, drawn over it)
export const drawRingerWings = (ctx, x, y) => {
  for (const s of [-1, 1]) at(ctx, wingPiece(s), x + s * 8.8, y - 8.4, s * 1.02, 0.92);
};
// The one in the nightcap: only its top half out; opens an eye, and goes down in the wool. `y`: the cap's rim
export function drawDozer(ctx, x, y, time, e, N) {
  const d = smoothU(clamp(e * 1.8 - 0.5, 0, 1));
  const b = breath(time, 1);
  const up = Math.max(clamp(e * 4, 0, 1), N.dark);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 30, y - 50, 60, 54);
  ctx.clip();
  drawOwlet(ctx, x, y + 8 + 4.6 * d, time, { lid: up > 0.4 ? blink(time, 0.35) : 1, tilt: 0.16 * (1 - up), look: up > 0.4 ? [-1.2, 1] : [0, 0.4], puff: b, wide: 0.3, dark: N.dark, bubble: up > 0.4 ? 0 : 0.5 + 0.5 * Math.sin(time * 1.7 + 1) });
  ctx.restore();
}

// ---------- The bat ----------
const BAT = ['#b48cc0', '#86608e', '#5c3e68', '#2e1c38'];
// (hung by its feet from 0,0: what's up for it is down for us)
const batPiece = () => piece('wl:bat', [-18, -6, 18, 46], (P) => {
  for (const s of [-1, 1]) P.stroke(cr([[s * 3, 6], [s * 3.4, 1], [s * 1.4, -2.4]], false, 4), BAT[3], 3);
  for (const s of [-1, 1]) {
    inked(P, poly(cr([[s * 2.6, 34], [s * 5.4, 42.6], [s * 10, 42.4], [s * 10.6, 35], [s * 8, 29]], true, 5)), BAT[1], BAT[3], 1.5);
    P.detail(poly(cr([[s * 5, 34], [s * 6.4, 39.4], [s * 9, 39.4], [s * 8.8, 34]], true, 4)), '#f0b4c4');
  }
  const h = ell(0, 30, 9.6, 8.6);
  inked(P, h, rad(-3, 27, 15, [[0, BAT[0]], [1, BAT[1]]]), BAT[3], 1.6);
  P.detail(ell(0, 26.6, 5, 3.6), '#ecd0e0', { clip: h });
  P.detail(ell(0, 27.6, 1.5, 1.1), BAT[3]);
  // wrapped in its own wings
  const w = poly(cr([[-5, 3], [5, 3], [10.6, 10], [10.6, 18], [6, 25.6], [0, 24], [-6, 25.6], [-10.6, 18], [-10.6, 10]], true, 6));
  inked(P, w, lin(0, 3, 0, 26, [[0, BAT[1]], [1, BAT[2]]]), BAT[3], 1.7);
  P.detail(poly(cr([[-2, 3], [4, 12], [1, 23], [6, 25.6], [10.6, 18], [10.6, 10], [5, 3]], true, 5)), rgba(BAT[0], 0.5), { clip: w });
  for (const L of [[[-3, 3], [3, 11], [0, 24]], [[-6, 4], [-8, 12], [-6, 22]], [[7, 5], [8.6, 12], [6.4, 22]]]) P.stroke(cr(L, false, 5), rgba(BAT[3], 0.75), 1.4, { clip: w });
}, { lw: 0 });
const batEyes = () => piece('wl:bateyes', [-9, 20, 9, 38], (P) => {
  // one open, one not going to
  P.detail(ell(-3.8, 31.6, 2.5, 2.6), '#fff4dc', { stroke: BAT[3], slw: 1.1 });
  P.detail(ell(-3.5, 31, 1.3, 1.4), BAT[3]);
  P.stroke([[-6.8, 34.8], [-1.6, 33.2]], BAT[3], 1.6);
  P.stroke(cr([[1.6, 31.6], [3.8, 30.4], [6.2, 31.6]], false, 4), BAT[3], 1.4);
  P.stroke(cr([[-2, 24.2], [0, 25], [2, 24.2]], false, 4), BAT[3], 1.2);
}, { lw: 0 });
const maskPiece = () => piece('wl:batmask', [-13, 24, 13, 40], (P) => {
  P.stroke(cr([[-10, 31], [0, 33], [10, 31]], false, 4), NIGHT[4], 2.6);
  const m = poly(cr([[-8.4, 29], [-3, 27.6], [0, 29], [3, 27.6], [8.4, 29], [8.6, 33.6], [4, 36], [0, 34.4], [-4, 36], [-8.6, 33.6]], true, 5));
  inked(P, m, lin(0, 28, 0, 36, [[0, '#8cb4ec'], [1, '#c4e0ff']]), NIGHT[4], 1.4);
  // (two shut eyes stitched on it)
  for (const s of [-1, 1]) {
    P.stroke(cr([[s * 4 - 2.4, 32], [s * 4, 30.6], [s * 4 + 2.4, 32]], false, 4), '#3c4690', 1.1);
    for (const d of [-1.6, 0, 1.6]) P.stroke([[s * 4 + d, 30.8], [s * 4 + d * 1.5, 29.4]], '#3c4690', 0.8);
  }
}, { lw: 0 });
export function drawBat(ctx, x, y, time, e) {
  const up = smoothU(clamp(e * 2.2 - 0.5, 0, 1));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.035 * Math.sin(time * 0.8) + 0.05 * up * Math.sin(time * 13) * (1 - up));
  const b = 1 + 0.03 * Math.sin(time * 1.5);
  at(ctx, batPiece(), 0, 0, 0, b, 1);
  if (up > 0.05) at(ctx, batEyes(), 0, 0);
  at(ctx, maskPiece(), 0, 6.4 * up);
  ctx.restore();
}

// ---------- The mouse in her bed ----------
const mousePiece = (awake) => piece(`wl:mouse${awake}`, [-14, -14, 14, 12], (P) => {
  const C = ['#f0e4e0', '#c4b0b8', '#5c4652'];
  for (const s of [-1, 1]) {
    inked(P, ell(s * 7, -7, 4.8, 4.8), C[1], C[2], 1.4);
    P.detail(ell(s * 7, -6.6, 3, 3), '#f4b8c4');
  }
  const h = poly(cr([[-8.4, 0], [-6, -6.6], [0, -8.4], [6, -6.6], [8.4, 0], [5, 6], [0, 7.6], [-5, 6]], true, 5));
  inked(P, h, rad(-2, -3, 13, [[0, C[0]], [1, C[1]]]), C[2], 1.5);
  P.detail(ell(0, 3, 1.7, 1.3), '#f08098', { stroke: C[2], slw: 0.8 });
  for (const s of [-1, 1]) {
    if (awake) {
      P.detail(ell(s * 3.6, -0.8, 1.7, 2), '#2e2028');
      P.detail(ell(s * 3.6 - 0.5, -1.6, 0.7, 0.7), '#ffffff');
    } else P.stroke(cr([[s * 3.6 - 2, -1], [s * 3.6, 0.6], [s * 3.6 + 2, -1]], false, 4), C[2], 1.3);
    for (const d of [0, 1.6]) P.stroke([[s * 4.4, 3 + d], [s * 9.4, 2.4 + d * 1.7]], rgba(C[2], 0.5), 0.8);
  }
  P.detail(ell(-5.4, 2.4, 1.6, 1), 'rgba(244,150,168,0.6)');
  P.detail(ell(5.4, 2.4, 1.6, 1), 'rgba(244,150,168,0.6)');
}, { lw: 0 });
export function drawMouseInBed(ctx, x, y, time, e) {
  const d = smoothU(clamp(e * 1.9 - 0.6, 0, 1));
  at(ctx, mousePiece(e > 0.2 ? 1 : 0), x - 9 * d, y + 7 * d, 0.22 * (1 - d) + 0.02 * Math.sin(time * 1.6));
}

// ---------- What moves by itself ----------
const jarStar = (v) => piece(`wl:jarstar${v}`, [-6, -6, 6, 6], (P) => star(P, 0, 0, 4.2, ['#fff4b0', '#ffd0e0', '#c4ecff'][v], ['#c88a2c', '#c86a90', '#4c8cb8'][v], 0.9), { lw: 0 });
export function drawJarStars(ctx, x, y, time, e) {
  glow(ctx, x, y - 13, 26, '#d8d4ff', 0.5);
  for (let i = 0; i < 4; i++) {
    const u = phase(null, `wl:jar${i}`, time, 1.1 + 0.2 * i + 1.2 * e) + i * 1.9;
    const h = Math.abs(Math.sin(u));
    at(ctx, jarStar(i % 3), x - 6.4 + i * 4.3, y - 4 - h * (9 + 4 * hash(i)), 0.5 * Math.sin(u * 0.5), 1 + 0.08 * (h - 0.5), 1 - 0.16 * (1 - h) ** 4);
  }
}
export const steam = (ctx, x, y, time, seed = 0) => {
  for (let i = 0; i < 3; i++) {
    const v = (time * 0.3 + i / 3 + seed) % 1;
    const b = y - v * 20;
    stroke(ctx, cr([[x + 2 * Math.sin(time * 1.8 + i), b + 4], [x + 3 * Math.sin(time * 1.8 + i + 1), b], [x + 2.6 * Math.sin(time * 1.8 + i + 2), b - 5]], false, 4), `rgba(255,255,255,${0.55 * Math.sin(Math.PI * v)})`, 2);
  }
};
