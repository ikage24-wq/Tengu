// Who lives in the Kitchen Garden (render/kitchengarden/): the mole in her barrow, the hedgehog in a tipped pot, the
// dormouse under the tea cloth, and what she grows: golden chanterelles that stand up straight for you, toadstools that
// pull a face. Every number comes off the clock; `e` is how stirred a thing is by someone passing, 0..1.
import { TAU, cr, poly, ell, rgba, lin, rad, piece, clamp, smoothU } from '../bossart/kit.js';
import { MOSS, hash, at, glow } from '../canopydoor/paint.js';
import { stroke } from '../brambletunnels/folk.js';
import { CREAM, RUST, rnd } from './pieces.js';

const GOLD = ['#fff0a8', '#ffcf58', '#f2a22e', '#c87220', '#7c3e16'];
const RED = ['#ffb4a0', '#f4624e', '#cf3340', '#8c1e34', '#541626'];

// ---------- What she grows ----------
const CH = [[25, 11, 4], [19, 13, 4.6], [29, 10, 3.6], [22, 14, 5]]; // how tall, how wide its trumpet, its stem
export const chantPiece = (v) => piece(`kg:chant${v}`, [-22, -40, 22, 4], (P) => {
  const one = (x, y, k, [h, r, s], seed) => {
    const X = (u) => x + u * k;
    const Y = (u) => y - u * k;
    const b = poly(cr([[X(-s), Y(-1)], [X(-s * 0.8), Y(h * 0.34)], [X(-s * 1.3), Y(h * 0.6)], [X(-r * 0.86), Y(h * 0.86)], [X(-r), Y(h)], [X(0), Y(h + 2)], [X(r), Y(h)], [X(r * 0.86), Y(h * 0.86)], [X(s * 1.3), Y(h * 0.6)], [X(s * 0.8), Y(h * 0.34)], [X(s), Y(-1)], [X(0), Y(-2)]], true, 6));
    P.add(b, lin(X(-r), 0, X(r), 0, [[0, GOLD[0]], [0.35, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.5 });
    // its folds, running down into the stem
    for (const u of [-0.72, -0.36, 0, 0.36, 0.72]) P.stroke(cr([[X(u * r * 0.95), Y(h - 2)], [X(u * r * 0.55), Y(h * 0.74)], [X(u * s * 0.8), Y(h * 0.48)]], false, 5), rgba(GOLD[3], 0.75), 1.2 * k, { clip: b });
    // its frilled rim, and the hollow of it
    const rim = [...Array(14)].map((_, i) => {
      const a = (i / 14) * TAU;
      const q = 1 + 0.11 * Math.sin(i * 2.2 + seed) + 0.05 * hash(seed + i);
      return [X(Math.cos(a) * r * 1.06 * q), Y(h + 0.6 - Math.sin(a) * 3.9 * q - 0.8 * Math.sin(i * 1.7 + seed))];
    });
    const R = poly(cr(rim, true, 5));
    P.add(R, lin(0, Y(h + 5), 0, Y(h - 4), [[0, GOLD[1]], [1, GOLD[0]]]), true, { lw: 1.5 });
    P.detail(ell(X(0.6), Y(h + 1.2), r * 0.66 * k, 2 * k), rgba(GOLD[2], 0.85), { clip: R });
    P.detail(ell(X(-r * 0.45), Y(h - 1.6), r * 0.3 * k, 0.9 * k), 'rgba(255,255,255,0.75)', { clip: R });
  };
  if (v === 1) one(10, 0, 0.56, CH[2], 4);
  if (v === 3) one(-10.6, 0, 0.5, CH[0], 7);
  one(0, 0, 1, CH[v], v * 3);
}, { out: GOLD[4], lw: 1.6 });
// face 0: dozing, sulky; 1: caught at it
export const toadPiece = (v, face) => piece(`kg:toad${v},${face}`, [-20, -42, 20, 4], (P) => {
  const [h, r] = [[19, 13], [23, 11.5], [21, 14]][v];
  const b = poly(cr([[-5.6, 1], [-6.4, -4], [-4.8, -h], [4.8, -h], [6.4, -4], [5.6, 1], [0, 2]], true, 6));
  P.add(b, lin(-6, 0, 6, 0, [[0, '#ffffff'], [1, '#e0c8b8']]), true, { lw: 1.5, lc: '#6a4440' });
  const y = -h * 0.5;
  if (face) {
    for (const s of [-1, 1]) P.stroke([[s * 3.6, y - 2.6], [s * 1.5, y - 1.2], [s * 3.6, y + 0.2]], '#4a1e2c', 1.2);
    P.detail(poly(cr([[-1.8, y + 1.2], [1.8, y + 1.2], [1.6, y + 4.4], [0, y + 5.4], [-1.6, y + 4.4]], true, 4)), '#ff7a90', { stroke: '#4a1e2c', slw: 0.9 });
  } else {
    for (const s of [-1, 1]) P.stroke(cr([[s * 3.9, y - 1.5], [s * 2.6, y - 0.6], [s * 1.3, y - 1.5]], false, 4), '#4a1e2c', 1.2);
    P.stroke(cr([[-1.6, y + 2.8], [0, y + 1.8], [1.6, y + 2.8]], false, 4), '#4a1e2c', 1.1);
  }
  // its frill and its cap
  P.add(poly(cr([[-6.4, -h + 3.4], [-3, -h + 5], [0, -h + 4], [3, -h + 5], [6.4, -h + 3.4], [5, -h], [-5, -h]], true, 4)), '#fff8ee', true, { lw: 1.1, lc: '#8a6460' });
  const c = poly(cr([[-r, -h + 1.4], [-r * 0.96, -h - 4], [-r * 0.6, -h - r * 0.78], [0, -h - r * 0.98], [r * 0.6, -h - r * 0.78], [r * 0.96, -h - 4], [r, -h + 1.4], [0, -h + 3]], true, 6));
  P.add(c, rad(-r * 0.4, -h - r * 0.6, r * 1.8, [[0, RED[0]], [0.25, RED[1]], [0.7, RED[2]], [1, RED[3]]]), true, { lw: 1.6 });
  for (const [x, u, q] of [[-0.55, 0.34, 0.17], [0.02, 0.66, 0.2], [0.56, 0.38, 0.15], [-0.06, 0.18, 0.11], [0.86, 0.1, 0.1]]) P.detail(ell(x * r, -h - u * r, q * r, q * r * 0.8), '#fff8ea', { clip: c });
}, { out: RED[4], lw: 1.6 });
// the best of the best, under glass
export const clochePiece = () => piece('kg:cloche', [-20, -50, 20, 4], (P) => {
  const b = poly(cr([[-16, 0], [-16, -24], [-11, -37], [0, -41], [11, -37], [16, -24], [16, 0]], true, 6));
  P.detail(b, 'rgba(216,244,255,0.2)', { stroke: 'rgba(96,136,156,0.95)', slw: 1.6 });
  P.stroke(cr([[-12, -7], [-12.4, -22], [-8, -33]], false, 5), 'rgba(255,255,255,0.9)', 2.4);
  P.stroke(cr([[12.6, -6], [12.8, -16]], false, 4), 'rgba(255,255,255,0.6)', 1.6);
  P.detail(ell(0, -43.6, 3.4, 3.2), '#e8f8ff', { stroke: '#60889c', slw: 1.4 });
  P.detail(rnd([[-17.6, -2], [17.6, -2], [17.6, 2], [-17.6, 2]], 1.6), '#d8a45e', { stroke: '#5c3420', slw: 1.3 });
}, { lw: 1.5 });
// the worst, under a pot it keeps lifting to see out
const eyesPiece = () => piece('kg:eyes', [-11, -7, 11, 3], (P) => {
  for (const s of [-1, 1]) {
    P.detail(ell(s * 4, -2, 3, 3.2), '#fffbe8');
    P.detail(ell(s * 4 + 0.6, -1.6, 1.5, 1.9), '#3a1424');
  }
}, { lw: 1 });
export function drawWorst(ctx, x, y, time, e, pot) {
  const u = (time * 0.17) % 1;
  // (it lifts, looks, and claps down again; quicker when you're there)
  const up = Math.max(smoothU(clamp(Math.sin(clamp((u - 0.1) / 0.4, 0, 1) * Math.PI) * 1.8, 0, 1)) * (1 - e), 0);
  const rattle = e * 0.06 * Math.sin(time * 21);
  if (up > 0.05) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 12, y - 9 * up - 1, 24, 9 * up + 2);
    ctx.clip();
    ctx.fillStyle = '#2a1220';
    ctx.beginPath();
    ctx.ellipse(x, y - 3, 10.5, 8, 0, 0, TAU);
    ctx.fill();
    at(ctx, eyesPiece(), x + 1.6 * Math.sin(time * 2.1), y - 2);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(x, y - 8 * up);
  ctx.rotate(-0.1 * up + rattle);
  ctx.scale(1, -1);
  ctx.translate(0, 24.4);
  at(ctx, pot, 0, 0);
  ctx.restore();
}

// ---------- The mole ----------
const MOLE = ['#a08ab0', '#75618a', '#3c2c4c'];
const molePiece = (shut) => piece(`kg:mole${shut ? 1 : 0}`, [-18, -32, 18, 8], (P) => {
  const b = poly(cr([[-12, 6], [-12.6, -8], [-9, -20], [0, -25], [9, -20], [12.6, -8], [12, 6]], true, 6));
  P.add(b, rad(-4, -16, 24, [[0, MOLE[0]], [1, MOLE[1]]]), true, { lw: 1.6 });
  P.detail(ell(0, 1, 7.6, 8), 'rgba(224,206,228,0.75)', { clip: b });
  P.add(ell(1, -11.4, 6.2, 4.6), '#ecdcea', true, { lw: 1.2 });
  P.add(ell(1.4, -14, 3.2, 2.5), rad(0.6, -15, 4, [[0, '#ffd0d8'], [1, '#f0708c']]), true, { lw: 1.2 });
  P.stroke(cr([[-1.8, -9.6], [1, -8.4], [3.8, -9.6]], false, 4), MOLE[2], 1.1);
  for (const x of [-5.4, 7]) {
    if (shut) P.stroke(cr([[x - 1.8, -16.4], [x, -15.2], [x + 1.8, -16.4]], false, 4), MOLE[2], 1.3);
    else {
      P.detail(ell(x, -16.4, 1.5, 1.8), MOLE[2]);
      P.detail(ell(x - 0.4, -17.1, 0.6, 0.6), '#ffffff');
    }
  }
  for (const x of [-7.4, 8.6]) P.detail(ell(x, -12.6, 2, 1.2), 'rgba(255,130,150,0.5)', { clip: b });
}, { out: MOLE[2], lw: 1.6 });
const strawPiece = () => piece('kg:straw', [-19, -13, 19, 6], (P) => {
  P.add(ell(0, 0, 16, 4), lin(0, -4, 0, 4, [[0, '#ffe9a4'], [1, '#d89c48']]), true, { lw: 1.5 });
  const c = poly(cr([[-8.6, -0.6], [-8, -7], [0, -10.4], [8, -7], [8.6, -0.6], [0, 1.4]], true, 5));
  P.add(c, lin(-8, 0, 8, 0, [[0, '#ffeeb0'], [1, '#e0a854']]), true, { lw: 1.5 });
  P.stroke(cr([[-8.6, -2.4], [0, -0.4], [8.6, -2.4]], false, 5), '#e0604e', 2.8, { clip: c });
  for (const [a, b] of [[-11, 1.4], [-4, 2.4], [5, 2.4], [12, 1.2]]) P.stroke([[a - 2, b], [a + 2, b]], 'rgba(140,84,30,0.5)', 0.9);
}, { out: '#6a3e1c', lw: 1.5 });
const pawPiece = () => piece('kg:paw', [-7, -6, 7, 5], (P) => {
  P.add(poly(cr([[-5, 3], [-5.4, -1], [-3.4, -3.6], [-1.6, -1.8], [0, -4.4], [1.6, -1.8], [3.6, -3.6], [5.4, -1], [5, 3]], true, 4)), lin(0, -4, 0, 3, [[0, '#ffd8d4'], [1, '#f0a0a4']]), true, { lw: 1.3 });
}, { out: MOLE[2], lw: 1.3 });
const heapPiece = () => piece('kg:heap', [-32, -20, 32, 4], (P) => {
  const b = poly(cr([[-29, 3], [-25, -4], [-15, -9], [-5, -13.6], [7, -13], [17, -8], [25, -4], [29, 3]], true, 6));
  P.add(b, lin(0, -14, 0, 2, [[0, '#9a6a48'], [1, '#553226']]), true, { lw: 1.6 });
  for (let k = 0; k < 16; k++) P.detail(ell(-22 + hash(k * 3) * 44, -1 - hash(k * 7) * 8, 2, 1.3), k % 3 ? 'rgba(50,22,20,0.45)' : 'rgba(232,180,130,0.5)', { clip: b });
}, { out: '#341a16', lw: 1.6 });
// up out of the earth at (x, y), y the top of the tub
export function drawMole(ctx, x, y, time, e) {
  const u = (time % 13) / 13;
  const out = Math.min(smoothU(clamp((u - 0.12) / 0.06, 0, 1)), 1 - smoothU(clamp((u - 0.8) / 0.05, 0, 1)));
  const up = out * (1 - smoothU(clamp(e * 1.7 - 0.3, 0, 1)));
  const my = y + 25 - 31 * up;
  // it looks one way, then the other
  const look = 2.6 * Math.sin(time * 0.9) * up;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 34, y - 70, 68, 68);
  ctx.clip();
  if (up > 0.02) at(ctx, molePiece(up < 0.5 || (time + 1.3) % 3.7 < 0.15), x + look * 0.5, my, 0.03 * look, 1, 1 + 0.02 * Math.sin(time * 3));
  ctx.restore();
  at(ctx, heapPiece(), x, y + 2);
  // its hat rides up with it, and stays sitting on the earth when it ducks
  const hy = Math.min(my - 23.4, y - 10.6);
  at(ctx, strawPiece(), x + look * 0.5, hy, 0.03 * look + 0.14 * (1 - up) + 0.02 * Math.sin(time * 2));
  if (up > 0.6) for (const s of [-1, 1]) at(ctx, pawPiece(), x + s * 14, y - 6 + (1 - up) * 14 - (s > 0 ? Math.max(0, Math.sin(time * 1.1)) ** 8 * 3 : 0), s * 0.12, s, 1);
}

// ---------- The hedgehog, asleep in a tipped pot ----------
const hogPiece = (awake) => piece(`kg:hog${awake ? 1 : 0}`, [-20, -22, 22, 4], (P) => {
  // a ball of soft prickles, and a face
  const N = 13;
  const sp = [];
  for (let k = 0; k <= N; k++) {
    const a = Math.PI * (1.04 + 0.94 * (k / N));
    sp.push([Math.cos(a) * 15.4 - 1, -2 + Math.sin(a) * 16.4], [Math.cos(a + 0.12) * 13 - 1, -2 + Math.sin(a + 0.12) * 14]);
  }
  const b = poly(cr([...sp, [13, 1], [0, 2.4], [-14, 1]], true, 4));
  P.add(b, rad(-4, -12, 24, [[0, '#c89a78'], [0.5, '#9a6c54'], [1, '#6a4440']]), true, { lw: 1.6 });
  for (let k = 0; k < 15; k++) {
    const [x, y] = [-10 + (k % 5) * 4.6 + (Math.floor(k / 5) % 2) * 2, -14 + Math.floor(k / 5) * 4.6];
    P.stroke([[x, y], [x - 1.4, y + 3.2]], 'rgba(255,226,190,0.6)', 1.3, { clip: b });
  }
  const f = poly(cr([[2, -10.6], [9, -10], [14, -5.4], [19, -2.4], [17.4, 0.6], [9, 2], [2, 1], [-0.6, -4.6]], true, 6));
  P.add(f, rad(8, -6, 14, [[0, '#ffeacc'], [1, '#e8bc94']]), true, { lw: 1.5 });
  P.add(ell(18.2, -2.4, 2.2, 1.9), '#4a2830', true, { lw: 0.9 });
  P.add(ell(3, -10, 3, 2.8), '#e0a888', true, { lw: 1.3 });
  if (awake) {
    P.detail(ell(10, -5.2, 1.5, 1.9), '#3a1e26');
    P.detail(ell(9.6, -6, 0.6, 0.7), '#ffffff');
  } else P.stroke(cr([[8, -5], [10, -3.8], [12, -5]], false, 4), '#3a1e26', 1.3);
  P.detail(ell(7.4, -1.8, 2.2, 1.3), 'rgba(255,120,120,0.5)', { clip: f });
  P.stroke(cr([[13, -0.6], [14.6, 0], [16, -0.9]], false, 4), '#3a1e26', 1);
}, { out: '#42262a', lw: 1.6 });
export function drawHog(ctx, x, y, time, e, pot) {
  const br = Math.sin(time * 1.5);
  ctx.save();
  // the pot on its side, its mouth to the right
  ctx.save();
  ctx.translate(x - 17, y - 16.4);
  ctx.rotate(Math.PI / 2);
  at(ctx, pot, 0, 0);
  ctx.restore();
  ctx.fillStyle = '#4a2824';
  ctx.beginPath();
  ctx.ellipse(x + 13.6, y - 16.4, 3.4, 14, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.rect(x + 11.5, y - 40, 60, 44);
  ctx.clip();
  const n = e > 0.2 ? 0.05 * e * Math.sin(time * 13) * Math.max(0, Math.sin(time * 2.4)) : 0;
  at(ctx, hogPiece(e > 0.3), x + 12 + 7 * smoothU(e), y - 0.6, n, 1 - 0.012 * br, 1 + 0.022 * br);
  ctx.restore();
  if (e < 0.3) {
    // (a breath of a snore)
    const u = (time * 0.24) % 1;
    const a = Math.sin(u * Math.PI) * 0.8 * (1 - e / 0.3);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#fff6e4';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x + 33 + u * 5 + Math.sin(time * 2) * 1.4, y - 6 - u * 15, 1.6 + u * 2.4, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

// ---------- The dormouse under the tea cloth ----------
const DOR = ['#ffe0a4', '#eaa95c', '#6a3a20'];
const dormousePiece = (shut) => piece(`kg:dormouse${shut ? 1 : 0}`, [-13, -19, 14, 5], (P) => {
  for (const x of [-5.6, 5]) {
    P.add(ell(x, -12.4, 3.7, 3.8), DOR[1], true, { lw: 1.4 });
    P.detail(ell(x + 0.3, -12, 2.2, 2.4), '#ffb8a8');
  }
  const h = poly(cr([[0, -14], [6.6, -11.6], [9.4, -5.6], [7, 0.6], [0, 2.4], [-7, 0.6], [-8.6, -5.6], [-6, -11.6]], true, 6));
  P.add(h, rad(-2, -9, 15, [[0, DOR[0]], [1, DOR[1]]]), true, { lw: 1.5 });
  P.detail(ell(1.8, -1.6, 5.2, 3.4), 'rgba(255,250,236,0.95)', { clip: h });
  for (const x of [-2.6, 5.4]) {
    if (shut) P.stroke(cr([[x - 1.9, -6], [x, -4.8], [x + 1.9, -6]], false, 4), DOR[2], 1.3);
    else {
      P.detail(ell(x, -5.8, 2, 2.6), '#341a1a');
      P.detail(ell(x - 0.6, -6.9, 0.8, 0.9), '#ffffff');
    }
  }
  P.detail(ell(1.8, -2.9, 1.4, 1), '#e8688a');
  for (const x of [-5.2, 7.4]) P.detail(ell(x, -2.8, 1.7, 1.1), 'rgba(255,110,110,0.5)', { clip: h });
}, { out: DOR[2], lw: 1.5 });
// out past the cloth's right edge at (x, y); drawn behind the cloth
export function drawDormouse(ctx, x, y, time, e) {
  const u = (time % 11) / 11;
  const out = Math.min(smoothU(clamp((u - 0.3) / 0.08, 0, 1)), 1 - smoothU(clamp((u - 0.82) / 0.05, 0, 1))) * (1 - smoothU(clamp(e * 1.8 - 0.4, 0, 1)));
  if (out < 0.02) return;
  const dx = x - 15 + 21 * out;
  // (a tail behind it, as thick as it is)
  at(ctx, dormousePiece((time + 0.7) % 3.3 < 0.14), dx, y - 3, 0.12 * out + 0.05 * Math.sin(time * 1.7));
  stroke(ctx, [[dx + 1, y - 1.4], [dx + 5, y - 0.8]], DOR[2], 4);
  stroke(ctx, [[dx + 1, y - 1.4], [dx + 5, y - 0.8]], '#ffc4b4', 2);
}

// ---------- A seedling that sits up for its drop of water ----------
const seedPiece = () => piece('kg:seed', [-14, -22, 14, 3], (P) => {
  P.stroke(cr([[0, 2], [-0.6, -6], [0, -12]], false, 5), MOSS[4], 4);
  P.stroke(cr([[0, 2], [-0.6, -6], [0, -12]], false, 5), MOSS[1], 2);
  for (const s of [-1, 1]) {
    const l = poly(cr([[0, -11], [s * 4, -17], [s * 10.6, -17.4], [s * 11.6, -13.4], [s * 6, -9.6]], true, 5));
    P.add(l, lin(0, -18, 0, -9, [[0, MOSS[0]], [1, MOSS[2]]]), true, { lw: 1.4 });
    P.stroke(cr([[s * 1.4, -11.6], [s * 6, -13.6], [s * 9.6, -14.6]], false, 4), rgba(MOSS[3], 0.6), 1, { clip: l });
  }
}, { out: MOSS[4], lw: 1.4 });
export const drawSeedling = (ctx, x, y, time, sip) => at(ctx, seedPiece(), x, y, 0.05 * Math.sin(time * 1.4), 1 - 0.07 * sip, 1 + 0.12 * sip);

// ---------- Her fireflies' jar ----------
export const jarPiece = () => piece('kg:jar', [-15, -30, 15, 16], (P) => {
  P.stroke(cr([[-7, -13], [-5, -22], [0, -25.6], [5, -22], [7, -13]], false, 6), '#5c3a22', 2.6);
  P.stroke(cr([[-7, -13], [-5, -22], [0, -25.6], [5, -22], [7, -13]], false, 6), '#c89a62', 1.2);
  const j = poly(cr([[-7, -11], [-9.6, -6], [-10, 6], [-8, 12], [0, 13], [8, 12], [10, 6], [9.6, -6], [7, -11]], true, 6));
  P.add(j, rad(0, 2, 15, [[0, '#fffde0'], [0.5, '#ffe68c'], [1, '#f0b04c']]), true, { lw: 1.6 });
  P.detail(poly([[-11, 8], [11, 8], [11, 14], [-11, 14]]), '#8cc468', { clip: j });
  for (const x of [-6, -1, 4]) P.stroke([[x, 10], [x + 1, 4.6]], '#4e8c48', 1.4, { clip: j });
  P.detail(ell(-5.6, -1, 1.8, 6, 0.1), 'rgba(255,255,255,0.85)', { clip: j });
  const c = poly(cr([[-9, -12], [0, -14.6], [9, -12], [12.4, -7.6], [7, -8.6], [3, -6.4], [-2, -8.4], [-7, -6.6], [-12.4, -8]], true, 4));
  P.add(c, '#fff2e0', true, { lw: 1.4 });
  for (const x of [-8, -2.6, 2.8, 8]) P.stroke([[x, -15], [x * 1.16, -6]], 'rgba(228,96,84,0.85)', 2, { clip: c });
  P.stroke(cr([[-11, -10.6], [0, -12], [11, -10.6]], false, 4), 'rgba(228,96,84,0.6)', 1.8, { clip: c });
}, { out: '#5a3018', lw: 1.6 });
export function drawJar(ctx, x, top, drop, time, e, lamp, i) {
  const sw = 0.05 * Math.sin(time * 1.05 + i * 1.7) + 0.16 * e * Math.sin(time * 4.4 + i);
  ctx.save();
  ctx.translate(x, top);
  ctx.rotate(sw);
  stroke(ctx, [[0, -2], [0, drop - 25]], '#4a2c1c', 3);
  stroke(ctx, [[0, -2], [0, drop - 25]], '#b98a58', 1.3);
  glow(ctx, 0, drop, 84, '#ffd88a', lamp * (0.82 + 0.1 * Math.sin(time * 2.3 + i) + 0.2 * e));
  at(ctx, jarPiece(), 0, drop);
  for (let k = 0; k < 3; k++) {
    const a = time * (1.1 + k * 0.24) + k * 2.1 + i;
    glow(ctx, Math.cos(a) * 5.4, drop + 1 + Math.sin(a * 1.3) * 5.4, 5, '#ffffff', 0.55 + 0.45 * Math.sin(time * 4 + k * 2));
  }
  ctx.restore();
  // and one that's always out
  const a = time * 0.8 + i * 2;
  const [fx, fy] = [x + Math.cos(a) * 26, top + drop + Math.sin(a * 1.7) * 15];
  const l = 0.5 + 0.5 * Math.sin(time * 3.1 + i * 2);
  glow(ctx, fx, fy, 9, '#fff6a8', l);
  ctx.fillStyle = rgba('#fffde4', 0.4 + 0.6 * l);
  ctx.beginPath();
  ctx.arc(fx, fy, 1.4, 0, TAU);
  ctx.fill();
}

// ---------- What hangs to dry ----------
const INKY = ['#4a2e6a', '#6c4658', '#642a1c', '#3a5440'];
const HERB = ['#c89ae8', '#f4ecdc', '#e88a4a', '#a8c89a'];
export const bunchPiece = (k) => piece(`kg:bunch${k}`, [-17, -4, 17, 46], (P) => {
  if (k === 1 || k === 2) {
    // a plait of garlic, or of onions
    P.stroke(cr([[0, 0], [-1.6, 10], [1.4, 22], [0, 34]], false, 6), '#6a4a2c', 5);
    P.stroke(cr([[0, 0], [-1.6, 10], [1.4, 22], [0, 34]], false, 6), '#d8b878', 2.6);
    const c = k === 1 ? ['#ffffff', '#f0e0dc', '#c8a4b4', '#6c4658'] : ['#ffd49a', '#e8924a', '#b4582c', '#642a1c'];
    [[-6, 13, 6], [6.4, 17, 6.2], [-6.2, 24, 6.6], [5.6, 29, 6.4], [-1, 36, 7]].forEach(([x, y, r]) => {
      const b = poly(cr([[x, y - r * 1.4], [x + r * 0.4, y - r * 0.7], [x + r, y + r * 0.1], [x + r * 0.5, y + r * 0.86], [x, y + r], [x - r * 0.5, y + r * 0.86], [x - r, y + r * 0.1], [x - r * 0.4, y - r * 0.7]], true, 5));
      P.add(b, rad(x - r * 0.4, y - r * 0.3, r * 1.7, [[0, c[0]], [0.5, c[1]], [1, c[2]]]), true, { lw: 1.5, lc: c[3] });
      for (const s of [-0.45, 0.4]) P.stroke(cr([[x, y - r], [x + s * r, y], [x + s * r * 0.5, y + r * 0.8]], false, 4), rgba(c[3], 0.32), 1, { clip: b });
    });
    return;
  }
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.16;
    const l = 35 - Math.abs(i - 3) * 2 + 2 * hash(i);
    const T = (u, v = 0) => [Math.sin(a) * l * u + Math.cos(a) * v, Math.cos(a) * l * u - Math.sin(a) * v];
    P.stroke([T(0), T(0.9)], MOSS[4], 2.8);
    P.stroke([T(0), T(0.9)], MOSS[1], 1.3);
    for (let j = 0; j < (k ? 4 : 6); j++) {
      const u = (k ? 0.4 : 0.5) + j * (k ? 0.18 : 0.095);
      for (const s of k ? [-1, 1] : [0]) P.add(k ? ell(...T(u, s * 2.8), 3.4, 1.8, Math.PI / 2 - a - s * 0.6) : ell(...T(u), 2.6, 2.2), k ? (j % 2 ? '#c0dcae' : HERB[3]) : j % 2 ? '#dcb8f8' : HERB[0], true, { lw: 1, lc: k ? '#4c6a50' : '#5c3a86' });
    }
  }
  P.stroke(cr([[-4, 7], [0, 8.6], [4, 7]], false, 4), RUST[3], 5);
  P.stroke(cr([[-4, 7], [0, 8.6], [4, 7]], false, 4), RUST[1], 3);
}, { out: INKY[k], lw: 1.5 });
// one cap on a string, drying
export const dryPiece = (v) => piece(`kg:dry${v}`, [-12, -8, 12, 10], (P) => {
  const r = [9, 7.6, 8.4][v];
  const b = poly(cr([[-2.4, -6], [2.4, -6], [3, -1], [r * 0.8, 3], [r, 6], [0, 7.6], [-r, 6], [-r * 0.8, 3], [-3, -1]], true, 5));
  P.add(b, lin(-r, 0, r, 0, [[0, '#ffe6a4'], [0.5, '#eeb458'], [1, '#c07a34']]), true, { lw: 1.5 });
  for (const u of [-0.6, 0, 0.6]) P.stroke(cr([[u * r, 6], [u * r * 0.5, 2], [u * 2, -2]], false, 4), 'rgba(150,84,30,0.55)', 1, { clip: b });
}, { out: GOLD[4], lw: 1.5 });
// a ring of apple, a red pepper, a slice of orange
export const driedPiece = (k) => piece(`kg:dried${k}`, [-11, -8, 11, 12], (P) => {
  if (k === 1) {
    P.add(ell(0, 1, 8, 7.4), rad(-2, -1, 11, [[0, '#fffbe4'], [1, '#ecd08c']]), true, { lw: 1.5, lc: '#a8443c' });
    P.detail(poly(cr([0, 1, 2, 3, 4].flatMap((i) => [[Math.cos(i * 1.257 - 1.57) * 4, 1 + Math.sin(i * 1.257 - 1.57) * 3.8], [Math.cos(i * 1.257 - 0.94) * 1.9, 1 + Math.sin(i * 1.257 - 0.94) * 1.8]]), true, 3)), '#8a5634');
  } else if (k === 2) {
    const b = poly(cr([[-3, -4], [3, -4], [4.6, 0], [3, 6], [-1, 10.4], [-3.4, 10], [-1.6, 5], [-4.4, 0]], true, 5));
    P.add(b, lin(-4, 0, 4, 0, [[0, '#ff8c70'], [0.5, '#e0403c'], [1, '#a02438']]), true, { lw: 1.5, lc: '#5c1424' });
    P.stroke(cr([[-2, -1], [-1.8, 3]], false, 3), 'rgba(255,240,230,0.8)', 1.3);
    P.add(poly(cr([[-3.6, -3], [0, -6.4], [3.6, -3], [0, -2]], true, 4)), '#6ba653', true, { lw: 1.2, lc: '#234a30' });
  } else {
    P.add(ell(0, 1, 8.2, 8), '#f08c34', true, { lw: 1.5, lc: '#8a3c18' });
    P.detail(ell(0, 1, 6.4, 6.2), '#ffe2a0');
    for (let i = 0; i < 6; i++) P.detail(poly(cr([[Math.cos(i * 1.047) * 1.2, 1 + Math.sin(i * 1.047) * 1.2], [Math.cos(i * 1.047 - 0.36) * 5.4, 1 + Math.sin(i * 1.047 - 0.36) * 5.2], [Math.cos(i * 1.047 + 0.36) * 5.4, 1 + Math.sin(i * 1.047 + 0.36) * 5.2]], true, 3)), '#ffae48');
  }
}, { lw: 1.5 });
export const flagPiece = (v) => piece(`kg:flag${v}`, [-11, -3, 11, 20], (P) => {
  const c = [[RUST[0], RUST[1], RUST[3]], [CREAM[0], CREAM[2], '#8c6260'], ['#b8e09a', '#6ba653', '#234a30']][v];
  const b = poly(cr([[-8, 0], [8, 0], [8.4, 9], [5, 13], [0, 16.4], [-5, 13], [-8.4, 9]], true, 4));
  P.add(b, lin(0, 0, 0, 16, [[0, c[0]], [1, c[1]]]), true, { lw: 1.4, lc: c[2] });
  P.detail(poly(cr([[0, 10], [-4, 5.6], [-2.4, 3.4], [0, 5], [2.4, 3.4], [4, 5.6]], true, 4)), v === 1 ? RUST[1] : 'rgba(255,250,236,0.85)', { clip: b });
}, { lw: 1.4 });
