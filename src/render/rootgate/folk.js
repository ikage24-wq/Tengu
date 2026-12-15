// Who lives in the Root Gate (render/rootgate/): the wood-mice, who tap the sap and boil it to syrup and have pancakes
// ready for the morning she wakes; a magpie chick in its family's treasure; a little bookworm up past its bedtime; a
// snail with a candle. Every number comes off the clock; `e` is how stirred a thing is by someone passing, 0..1.
import { TAU, cr, poly, ell, rgba, lin, rad, piece, clamp, lerp, smoothU } from '../bossart/kit.js';
import { HEART, MOSS, SAP, hash, at, glow } from '../canopydoor/paint.js';
import { drawCarved } from '../canopydoor/carve.js';
import { stroke, candle } from '../brambletunnels/folk.js';
import { STALL, TAP, SNAIL, BARRELS } from './layout.js';

const blink = (time, ph) => (time + ph) % 4.1 < 0.15;

// ---------- A wood-mouse ----------
// face 0 awake, 1 glad, 2 asleep; c its coat; hat 'cap' (an acorn's), 'cook' or none; paws [left, right] where its
// hands are, from its feet; it looks to the right (dir -1 the left)
const COAT = [['#e8bf94', '#bd8a60', '#5a3020'], ['#d3c6cf', '#9a8a9a', '#463646'], ['#f4d8a4', '#d0a468', '#6a4222']];
const mouseBody = (c, apron) => piece(`rg:mouse${c}${apron ? 'a' : ''}`, [-12, -20, 12, 4], (P) => {
  const C = COAT[c];
  for (const x of [-4, 4.4]) P.add(ell(x, -0.4, 4, 2.2), '#ffc4b8', true, { lw: 1.1 });
  const b = poly(cr([[0, -18], [5.6, -14], [8, -7], [6, -1], [0, 0.4], [-6, -1], [-8, -7], [-5.6, -14]], true, 6));
  P.add(b, rad(-2, -10, 14, [[0, C[0]], [1, C[1]]]), true, { lw: 1.4 });
  P.detail(ell(1, -6, 5, 6.4), 'rgba(255,248,232,0.92)', { clip: b });
  if (apron) {
    P.detail(poly(cr([[-4, -12], [6, -12], [8, 0], [-6, 0]], true, 3)), '#fffaf0', { clip: b, stroke: 'rgba(150,80,90,0.6)', slw: 0.9 });
    P.detail(poly(cr([[1, -3.6], [-2, -7], [-0.6, -8.8], [1, -7.6], [2.6, -8.8], [4, -7]], true, 4)), '#ff8fa4', { clip: b });
  }
}, { out: COAT[c][2], lw: 1.4 });
const mouseHead = (c, face) => piece(`rg:mousehead${c}${face}`, [-14, -18, 15, 9], (P) => {
  const C = COAT[c];
  for (const [x, y, r] of [[-6.4, -8.4, 5], [5.4, -9.4, 4.8]]) {
    P.add(ell(x, y, r, r * 1.04), C[1], true, { lw: 1.4 });
    P.detail(ell(x + 0.4, y + 0.5, r * 0.66, r * 0.7), '#ffb8b4');
  }
  const h = poly(cr([[-1, -8.6], [5, -7], [8.4, -2.4], [11.6, 1], [9.6, 3.8], [3, 6], [-4, 5.6], [-8.6, 2], [-8.4, -4]], true, 6));
  P.add(h, rad(-1, -3, 13, [[0, C[0]], [1, C[1]]]), true, { lw: 1.4 });
  P.detail(ell(6, 3.6, 6, 3.2), 'rgba(255,248,234,0.9)', { clip: h });
  P.detail(ell(11, 0.8, 1.7, 1.4), '#f0788c', { stroke: C[2], slw: 0.8 });
  for (const x of [0.6, 7]) {
    if (face === 1) P.stroke(cr([[x - 1.9, -0.6], [x, -2.7], [x + 1.9, -0.6]], false, 5), C[2], 1.4);
    else if (face === 2) P.stroke(cr([[x - 1.9, -1.8], [x, -0.1], [x + 1.9, -1.8]], false, 5), C[2], 1.3);
    else {
      P.detail(ell(x, -1.5, 1.6, 2.1), C[2]);
      P.detail(ell(x - 0.5, -2.4, 0.7, 0.8), '#ffffff');
    }
  }
  P.detail(ell(-2.6, 1.8, 2.1, 1.3), 'rgba(255,120,120,0.55)', { clip: h });
  if (face === 1) P.detail(poly(cr([[5.6, 2.8], [8.8, 2.6], [7.6, 5], [6.2, 5]], true, 3)), '#a8485a');
  else P.stroke(cr([[6, 3], [7.4, 4], [9, 3]], false, 4), C[2], 1);
}, { out: COAT[c][2], lw: 1.4 });
const capPiece = (kind) => piece(`rg:mousehat${kind}`, [-13, -18, 12, 4], (P) => {
  if (kind === 'cook') {
    P.add(poly(cr([[-6, 0], [-7, -6], [-10, -10], [-5, -15], [0, -16.4], [5, -14.6], [8.4, -10], [6, -6], [6, 0]], true, 5)), lin(0, -16, 0, 0, [[0, '#ffffff'], [1, '#ecdce0']]), true, { lw: 1.4 });
    P.stroke(cr([[-6.4, -3.6], [0, -2.6], [6.2, -3.6]], false, 4), '#ff9aac', 2);
  } else {
    const b = poly(cr([[-9, 1], [-7, -5], [0, -8.6], [7, -5.4], [8.6, 1], [0, 2.6]], true, 6));
    P.add(b, lin(0, -9, 0, 2, [[0, '#b98050'], [1, '#744626']]), true, { lw: 1.4 });
    for (let r = 0; r < 3; r++) for (let k = -3; k <= 3; k++) P.stroke(cr([[k * 3.4 + (r % 2) * 1.7 - 1.6, -5 + r * 2.8], [k * 3.4 + (r % 2) * 1.7, -3.6 + r * 2.8], [k * 3.4 + (r % 2) * 1.7 + 1.6, -5 + r * 2.8]], false, 3), 'rgba(50,24,12,0.45)', 0.9, { clip: b });
    P.stroke([[0, -8], [1.4, -12]], '#5a3218', 2.4);
  }
}, { out: kind === 'cook' ? '#8a6072' : '#4a2814', lw: 1.4 });
export function drawMouse(ctx, x, y, time, { dir = 1, face = 0, c = 0, hat = null, apron = false, k = 1, paws = [[-7, -8], [8, -8]], r = 0, ph = 0, tail = 1, hold = null } = {}) {
  const C = COAT[c];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * k, k);
  ctx.rotate(r);
  ctx.lineCap = ctx.lineJoin = 'round';
  if (tail) {
    const w = Math.sin(time * 2.2 + ph) * 2.6;
    const T = cr([[-5, -3], [-12, -2], [-17, -7 + w], [-15, -13 + w * 1.4]], false, 6);
    stroke(ctx, T, C[2], 3.4);
    stroke(ctx, T, '#f2aca4', 1.6);
  }
  const arm = ([px, py], s) => {
    const A = cr([[s * 5, -13], [(s * 5 + px) / 2 + s * 1.6, (-13 + py) / 2 + 2], [px, py]], false, 5);
    stroke(ctx, A, C[2], 5.2);
    stroke(ctx, A, C[1], 2.9);
    ctx.fillStyle = '#ffc4b8';
    ctx.strokeStyle = C[2];
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, TAU);
    ctx.fill();
    ctx.stroke();
  };
  arm(paws[0], -1);
  at(ctx, mouseBody(c, apron), 0, 0);
  const n = 0.05 * Math.sin(time * 1.9 + ph);
  ctx.save();
  ctx.translate(0.6, -19);
  ctx.rotate(n);
  at(ctx, mouseHead(c, face === 0 && blink(time, ph) ? 2 : face), 0, 0);
  if (hat) at(ctx, capPiece(hat), -0.6, -7);
  ctx.restore();
  if (hold) hold(ctx);
  arm(paws[1], 1);
  ctx.restore();
}

// ---------- The pancake stall ----------
const stallPiece = (front) => piece(`rg:stall${front ? 1 : 0}`, [-66, -112, 66, 6], (P) => {
  const wood = (x0, x1) => lin(x0, 0, x1, 0, [[0, '#c98e58'], [1, '#8a5632']]);
  if (!front) {
    P.detail(ell(0, 1, 62, 4.4), 'rgba(24,8,12,0.35)', { blur: 2 });
    for (const x of [-50, 50]) P.add(poly(cr([[x - 3.4, 2], [x - 3, -90], [x + 3, -90], [x + 3.4, 2]], true, 2)), wood(x - 4, x + 4), true, { lw: 1.6 });
    return;
  }
  // the counter
  const c = poly([[-54, 2], [-55, -22], [55, -22], [54, 2]]);
  P.add(c, lin(0, -22, 0, 2, [[0, '#c08450'], [1, '#85502e']]), true, { lw: 1.6 });
  for (const x of [-36, -18, 0, 18, 36]) P.stroke([[x, -20], [x + 0.6, 2]], 'rgba(70,32,16,0.45)', 1.3, { clip: c });
  for (const [x, y] of [[-27, -9], [9, -12], [28, -6]]) P.stroke(cr([[x - 5, y], [x, y - 2], [x + 5, y]], false, 4), 'rgba(70,32,16,0.35)', 1.1, { clip: c });
  P.add(poly(cr([[-59, -23.4], [-57, -26], [0, -26.4], [57, -26], [59, -23.4], [57, -21], [0, -20.6], [-57, -21]], true, 3)), lin(0, -27, 0, -20, [[0, '#f0c48c'], [1, '#b67c48']]), true, { lw: 1.6 });
  // the awning, its hem in scallops
  const n = 8;
  for (let k = 0; k < n; k++) {
    const x0 = -58 + (116 * k) / n;
    const x1 = -58 + (116 * (k + 1)) / n;
    const s = [[x0 * 0.9, -89], [x1 * 0.9, -89], [x1, -74]];
    for (let j = 1; j <= 6; j++) s.push([x1 - ((x1 - x0) * j) / 6, -74 + 7 * Math.sin((j / 6) * Math.PI)]);
    P.add(poly(s), k % 2 ? lin(0, -89, 0, -68, [[0, '#fffaf0'], [1, '#ecd6c4']]) : lin(0, -89, 0, -68, [[0, '#ff9c8c'], [1, '#dc5f68']]), true, { lw: 1.6 });
  }
  // the board its name's cut into
  const b = poly(cr([[-52, -90], [-54, -98], [-50, -107], [0, -109], [50, -107], [54, -98], [52, -90], [0, -88]], true, 5));
  P.add(b, lin(0, -109, 0, -88, [[0, HEART[0]], [1, HEART[2]]]), true, { lw: 1.8 });
  for (const y of [-103, -94]) P.stroke(cr([[-48, y], [-10, y + 1.4], [20, y - 1], [48, y + 0.6]], false, 5), rgba(HEART[4], 0.2), 1, { clip: b });
}, { out: '#4a2416', lw: 1.6 });
const pancake = (k = 0) => piece(`rg:pancake${k}`, [-13, -5, 13, 5], (P) => {
  P.add(ell(0, 0, 10.4, 2.9), lin(0, -3, 0, 3, [[0, '#ffdf9c'], [0.5, '#e8a855'], [1, '#b87432']]), true, { lw: 1.2 });
  P.detail(ell(k ? 1 : -1, -0.8, 7, 1.4), 'rgba(176,104,44,0.45)');
}, { out: '#6e3a18', lw: 1.2 });
const toppingPiece = () => piece('rg:topping', [-14, -8, 14, 16], (P) => {
  P.add(poly(cr([[-9, 0], [0, -2.6], [9, 0], [9.6, 6], [7.4, 8], [6, 3], [2, 3.4], [1, 10], [-1.6, 10], [-2.4, 3.4], [-6.4, 3], [-7.4, 6], [-9.4, 5]], true, 4)), lin(0, -3, 0, 10, [[0, SAP[1]], [1, SAP[3]]]), true, { lw: 1.1 });
  P.add(poly([[-3.4, -5], [3, -5.4], [3.6, -1.4], [-3, -1]]), lin(0, -5, 0, -1, [[0, '#fffbd0'], [1, '#ffe07c']]), true, { lw: 1.1 });
}, { out: '#7a3c12', lw: 1.1 });
const panPiece = () => piece('rg:pan', [-12, -6, 24, 6], (P) => {
  P.add(poly(cr([[10, -1.6], [21, -4], [22, -1.6], [11, 1]], true, 3)), '#8a5632', true, { lw: 1.2 });
  P.add(poly(cr([[-11, -2], [11, -2], [9, 3], [-9, 3]], true, 4)), lin(0, -2, 0, 3, [[0, '#6e6478'], [1, '#3e3648']]), true, { lw: 1.3 });
}, { out: '#241a2c', lw: 1.3 });
const jarPiece = () => piece('rg:jar', [-8, -20, 8, 3], (P) => {
  const b = poly(cr([[-6, 0], [-6.6, -9], [-4.4, -14], [4.4, -14], [6.6, -9], [6, 0]], true, 4));
  P.add(b, lin(-6, 0, 6, 0, [[0, SAP[1]], [0.5, SAP[2]], [1, SAP[3]]]), true, { lw: 1.3 });
  P.detail(ell(-3, -7, 1.3, 4), 'rgba(255,255,255,0.7)', { clip: b });
  P.add(poly(cr([[-5.4, -14], [-5, -18], [5, -18], [5.4, -14]], true, 3)), '#ff9a94', true, { lw: 1.2 });
}, { out: '#7a3c12', lw: 1.3 });
export function drawStall(ctx, time, near, S) {
  const { x, y } = STALL;
  if (!near(x, y, 110, 130)) return;
  const e = S.at('stall', x, y, 120);
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  at(ctx, stallPiece(false), 0, 0);
  // the cook: a flip every couple of seconds, the pancake once over in the air
  const T = 2.3;
  const t = (time % T) / T;
  const toss = t < 0.14 ? -smoothU(t / 0.14) * 0.2 : t < 0.22 ? lerp(-0.2, 0.5, (t - 0.14) / 0.08) : 0.5 * Math.exp(-(t - 0.22) * 9) * Math.cos((t - 0.22) * 24);
  const air = clamp((t - 0.2) / 0.42, 0, 1);
  const [px, py] = [35, -29.4 - Math.max(0, toss) * 11];
  drawMouse(ctx, 5, -17 - Math.max(0, toss) * 3, time, { face: air > 0 && air < 1 ? 1 : 0, hat: 'cook', apron: true, k: 1.12, paws: [[-8, -9], [13, -9 - toss * 8]], ph: 1 });
  glow(ctx, px - 2, -30, 24, '#ff9a3c', 0.5 + 0.1 * Math.sin(time * 8));
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-toss * 0.5);
  ctx.scale(-1, 1);
  at(ctx, panPiece(), 0, 0);
  ctx.restore();
  at(ctx, pancake(air > 0.5 ? 1 : 0), px - 1 + 2 * Math.sin(air * Math.PI), py - 3.4 - Math.sin(air * Math.PI) * 34, air * TAU * 0.5, 0.86, 0.86);
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.45 + k / 4) % 1;
    ctx.fillStyle = `rgba(255,248,236,${0.42 * Math.sin(u * Math.PI)})`;
    ctx.beginPath();
    ctx.arc(px - 4 + k * 3 + 3 * Math.sin(u * 5 + k), py - 6 - u * 24, 2 + u * 4, 0, TAU);
    ctx.fill();
  }
  at(ctx, stallPiece(true), 0, 0);
  drawCarved(ctx, 'PANCAKES', 0, -93, 11.6);
  // a stack with the syrup still running, and the jar it came from
  for (let k = 0; k < 4; k++) at(ctx, pancake(k % 2), -33 + (hash(k) - 0.5) * 2.4, -28.6 - k * 4.3);
  at(ctx, toppingPiece(), -33, -44);
  at(ctx, jarPiece(), -13, -25.4);
  glow(ctx, -13, -33, 13, '#ffd070', 0.4);
  ctx.restore();
  // the smallest one, with its plate up, hopping for the next
  const j = Math.abs(Math.sin(time * 3.1)) ** 1.4 * (5 + 4 * e);
  drawMouse(ctx, x + 68, y - j, time, { dir: -1, face: 1, c: 2, k: 0.76, paws: [[10, -9], [13, -10]], ph: 3, hold: (g) => at(g, platePiece(), 16, -13) });
}
const platePiece = () => piece('rg:plate', [-13, -5, 13, 5], (P) => {
  P.add(ell(0, 0, 11, 3.4), lin(0, -3, 0, 3, [[0, '#ffffff'], [1, '#c8d4ec']]), true);
  P.add(ell(0, -1.2, 7, 2), lin(0, -3, 0, 1, [[0, '#ffdf9c'], [1, '#d08c42']]), true, { lw: 1, lc: '#6e3a18' });
  P.detail(ell(-1, -1.7, 2.6, 0.8), SAP[2]);
}, { out: '#56608a', lw: 1.2 });

// ---------- The tap ----------
const tapPiece = () => piece('rg:tap', [-16, -10, 18, 12], (P) => {
  P.add(ell(-8, 0, 5.4, 6.6), lin(0, -6, 0, 6, [[0, HEART[1]], [1, HEART[3]]]), true, { lw: 1.4 });
  P.add(poly(cr([[-9, -3], [7, -2.4], [13, 1], [13, 5.4], [9, 5.4], [6, 2.6], [-9, 2.6]], true, 4)), lin(0, -3, 0, 5, [[0, '#f4d48a'], [1, '#b87c34']]), true, { lw: 1.4 });
  P.add(poly(cr([[-1, -3], [-3, -8], [5, -8], [3, -3]], true, 3)), '#e88a6c', true, { lw: 1.3 });
}, { out: '#5a2c12', lw: 1.4 });
const bucketPiece = () => piece('rg:bucket', [-17, -26, 17, 4], (P) => {
  P.stroke(cr([[-11, -18], [0, -25], [11, -18]], false, 6), '#4a2416', 2.6);
  const b = poly([[-12, -18], [12, -18], [10, 1], [-10, 1]]);
  P.add(b, lin(-12, 0, 12, 0, [[0, '#d09a64'], [0.4, '#b67c48'], [1, '#7c4a2a']]), true, { lw: 1.6 });
  for (const x of [-5.4, 0.2, 5.6]) P.stroke([[x * 1.1, -18], [x * 0.9, 1]], 'rgba(70,32,16,0.45)', 1.1, { clip: b });
  for (const y of [-13.4, -4]) P.stroke([[-13, y], [13, y]], '#e8c078', 2.4, { clip: b });
  P.add(ell(0, -18, 11.6, 3.2), '#7c4a2a', true, { lw: 1.5 });
  P.detail(ell(0, -17.6, 9.8, 2.3), lin(0, -20, 0, -15, [[0, SAP[3]], [1, SAP[1]]]));
}, { out: '#4a2416', lw: 1.6 });
export function drawTap(ctx, time, near, S) {
  const { x, y, foot } = TAP;
  if (!near(x + 40, foot, 70, 130)) return;
  const bx = x + 43;
  at(ctx, tapPiece(), x + 30, y);
  // a drop swells, lets go, lands
  const u = (time * 0.55) % 1;
  const fall = foot - 18 - (y + 6);
  if (u < 0.62) glow(ctx, bx, y + 7 + u * 3, 1.6 + u * 4, SAP[1], 1, 2 + u * 5.4);
  else if (u < 0.86) glow(ctx, bx, y + 9 + ((u - 0.62) / 0.24) ** 2 * fall, 4, SAP[1], 1, 6);
  at(ctx, bucketPiece(), bx, foot);
  if (u > 0.84) {
    const v = (u - 0.84) / 0.16;
    ctx.strokeStyle = `rgba(255,252,220,${1 - v})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(bx, foot - 17.6, 2 + v * 7, 0.6 + v * 1.6, 0, 0, TAU);
    ctx.stroke();
  }
  // whoever's minding it dips a spoon, and has a taste
  const q = (time * 0.24) % 1;
  const lift = smoothU(clamp((q - 0.3) / 0.12, 0, 1)) * (1 - smoothU(clamp((q - 0.74) / 0.12, 0, 1)));
  const e = S.at('tap', bx, foot, 70);
  const paw = [lerp(12, 9.4, lift), lerp(-17 + Math.sin(time * 4) * (1 - lift), -17, lift)];
  drawMouse(ctx, bx - 25, foot, time, {
    dir: 1, face: lift > 0.6 || e > 0.6 ? 1 : 0, c: 1, hat: 'cap', k: 0.96, paws: [[-6, -8], paw], ph: 5,
    hold: (g) => {
      const tip = [paw[0] + lerp(5, 3, lift), paw[1] + lerp(2, -1.6, lift)];
      stroke(g, [[paw[0] - 5, paw[1] - 3], tip], '#4a2416', 3);
      stroke(g, [[paw[0] - 5, paw[1] - 3], tip], '#e8c078', 1.5);
      glow(g, tip[0], tip[1], 4, SAP[1], 0.95);
    },
  });
}

// ---------- The walnut boat ----------
const shellPiece = () => piece('rg:walnut', [-27, -8, 27, 12], (P) => {
  const b = poly(cr([[-23, -4], [0, -2], [23, -4], [19, 4.6], [9, 8.4], [-9, 8.4], [-19, 4.6]], true, 6));
  P.add(b, lin(0, -4, 0, 9, [[0, '#dca870'], [1, '#8e5a34']]), true, { lw: 1.7 });
  for (const [x, w] of [[-13, 3], [-5, -2], [4, 3], [12, -2]]) P.stroke(cr([[x, -3], [x + w, 2], [x * 0.8, 8]], false, 5), 'rgba(80,38,18,0.5)', 1.4, { clip: b });
  P.stroke(cr([[-22, -3.4], [0, -1.4], [22, -3.4]], false, 6), '#f6d2a0', 2.2, { clip: b });
}, { out: '#4a2416', lw: 1.7 });
export function drawBoat(ctx, x, y, time, e) {
  const bob = 1.4 * Math.sin(time * 1.5);
  const row = time * 1.9;
  ctx.save();
  ctx.translate(x + 9 * Math.sin(time * 0.35), y + bob);
  ctx.rotate(0.035 * Math.sin(time * 1.5 + 1) + e * 0.05 * Math.sin(time * 6));
  ctx.lineCap = 'round';
  // (a leaf on a twig for a sail, filling and falling slack)
  stroke(ctx, [[-13, -2], [-13, -44]], '#4a2416', 3.4);
  stroke(ctx, [[-13, -2], [-13, -44]], '#b67c48', 1.7);
  at(ctx, sailPiece(), -13, -42, 0.03 * Math.sin(time * 1.2), 1 + 0.1 * Math.sin(time * 1.1), 1);
  const [hx, hy] = [12 + 3 * Math.cos(row), -13 + 2 * Math.sin(row)];
  drawMouse(ctx, 3, 0, time, { face: e > 0.5 ? 1 : 0, c: 0, hat: 'cap', k: 0.94, r: 0.06 * Math.cos(row), paws: [[-3, -10], [hx, hy]], ph: 2, tail: 0 });
  at(ctx, shellPiece(), 0, 0);
  // the spoon it rows with
  const tip = [25 + 5 * Math.cos(row), 8 + 3.4 * Math.sin(row)];
  stroke(ctx, [[hx + 1, hy - 4], tip], '#56608a', 3.2);
  stroke(ctx, [[hx + 1, hy - 4], tip], '#e4ecf8', 1.7);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,252,226,0.6)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(x + 9 * Math.sin(time * 0.35), y + 7, 27 + 2 * Math.sin(time * 1.5), 3.4, 0, 0.1, Math.PI - 0.1);
  ctx.stroke();
}
const sailPiece = () => piece('rg:sail', [-4, -6, 28, 36], (P) => {
  const l = poly(cr([[0, -1], [9, 2], [19, 10], [23, 20], [17, 27], [7, 30], [0, 31]], true, 6));
  P.add(l, lin(0, 0, 22, 24, [[0, MOSS[0]], [1, MOSS[2]]]), true, { lw: 1.6 });
  P.stroke(cr([[1, 1], [9, 13], [16, 24]], false, 5), rgba(MOSS[4], 0.5), 1.1, { clip: l });
  for (const [a, b] of [[[5, 7], [13, 8]], [[9, 13], [19, 15]], [[6, 9], [4, 19]], [[11, 17], [9, 26]]]) P.stroke([a, b], rgba(MOSS[4], 0.35), 0.9, { clip: l });
}, { out: MOSS[4], lw: 1.6 });

// ---------- The syrup barrels, and who should be watching them ----------
const barrelPiece = () => piece('rg:barrel', [-22, -36, 22, 4], (P) => {
  const b = poly(cr([[-13, 1], [-17, -8], [-18, -16], [-17, -24], [-13, -32], [13, -32], [17, -24], [18, -16], [17, -8], [13, 1]], true, 4));
  P.add(b, lin(-18, 0, 18, 0, [[0, '#9a6038'], [0.35, '#d6a068'], [0.7, '#b07444'], [1, '#6e4024']]), true, { lw: 1.8 });
  for (const x of [-10, -3.4, 3.4, 10]) P.stroke(cr([[x * 0.8, -32], [x * 1.1, -16], [x * 0.8, 1]], false, 5), 'rgba(70,32,16,0.45)', 1.2, { clip: b });
  for (const y of [-27, -5]) P.stroke(cr([[-19, y], [0, y + 2], [19, y]], false, 5), '#f0c878', 3, { clip: b });
  // a drop of syrup painted on it
  P.detail(poly(cr([[0, -23], [4.6, -15], [3.4, -10.6], [0, -9.4], [-3.4, -10.6], [-4.6, -15]], true, 5)), lin(0, -23, 0, -9, [[0, SAP[1]], [1, SAP[3]]]), { stroke: rgba(SAP[4], 0.9), slw: 1.1 });
  P.detail(ell(-1.4, -14, 1, 2), 'rgba(255,255,255,0.75)');
}, { out: '#4a2416', lw: 1.8 });
const napPiece = () => piece('rg:nap', [-20, -19, 16, 4], (P) => {
  const C = COAT[0];
  const b = poly(cr([[-15, 0], [-16, -7], [-9, -13], [0, -13], [8, -8], [10, 0]], true, 6));
  P.add(b, rad(-5, -8, 16, [[0, C[0]], [1, C[1]]]), true, { lw: 1.4 });
  P.detail(ell(-4, 0, 10, 3), 'rgba(255,248,232,0.75)', { clip: b });
  P.add(ell(-11, 0.4, 4.4, 2), '#ffc4b8', true, { lw: 1.1 });
}, { out: COAT[0][2], lw: 1.4 });
export function drawBarrels(ctx, time, near, S) {
  const { x, y } = BARRELS;
  if (!near(x, y, 60, 100)) return;
  const e = S.at('barrels', x, y, 70);
  for (const s of [-1, 1]) at(ctx, barrelPiece(), x + s * 19, y);
  at(ctx, barrelPiece(), x, y - 32);
  const b = Math.sin(time * 1.5);
  ctx.save();
  ctx.translate(x - 1, y - 64);
  ctx.lineCap = 'round';
  const T = cr([[-13, -2], [-19, 2], [-21 + 2 * Math.sin(time * 1.3), 12], [-19 + 5 * Math.sin(time * 1.3 - 0.6), 21]], false, 6);
  stroke(ctx, T, COAT[0][2], 3.4);
  stroke(ctx, T, '#f2aca4', 1.6);
  at(ctx, napPiece(), 0, 0, 0, 1 + 0.02 * b, 1 + 0.05 * b);
  // (half an eye, if you come close, and off again)
  at(ctx, mouseHead(0, e > 0.7 ? 0 : 2), 9, -5 - 0.6 * b, 0.1 + 0.03 * b);
  at(ctx, capPiece('cap'), 8, -12 - 0.6 * b, 0.35);
  const p = (time * 0.24) % 1;
  const r = 1 + 4.4 * Math.sin(Math.min(1, p * 1.12) * Math.PI * 0.5);
  if (p < 0.9 && e < 0.7) {
    ctx.fillStyle = 'rgba(224,244,255,0.5)';
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(21 + r * 0.7, -4 - r * 0.5, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- The snail with the candle ----------
const snailShell = () => piece('rg:snailshell', [-18, -32, 18, 4], (P) => {
  const b = ell(0, -13, 14, 13.4);
  P.add(b, rad(-4, -18, 24, [[0, '#c8f0ea'], [0.5, '#62b2bc'], [1, '#2f6a86']]), true, { lw: 1.7 });
  const L = [];
  for (let i = 0; i <= 46; i++) {
    const a = -0.6 + i * 0.28;
    const r = 12.4 * (1 - i / 50);
    L.push([1 + Math.cos(a) * r, -13 + Math.sin(a) * r * 0.96]);
  }
  P.stroke(L, 'rgba(24,62,88,0.8)', 2, { clip: b });
  P.stroke(L.map(([x, y]) => [x - 0.6, y - 1.5]), 'rgba(255,246,214,0.6)', 1.1, { clip: b });
  // the candle's wax, run down over it
  P.add(poly(cr([[-4, -32], [4, -32], [4.6, -25], [8, -23], [7.4, -19], [4.4, -21.6], [1, -20], [-1.6, -22.6], [-5, -18.6], [-7, -21.4], [-4.6, -25]], true, 4)), lin(0, -32, 0, -18, [[0, '#fffaf0'], [1, '#ecd2bc']]), true, { lw: 1.4 });
}, { out: '#1f4258', lw: 1.7 });
export function drawSnail(ctx, time, near, S, you) {
  const { x, y } = SNAIL;
  if (!near(x, y, 50, 70)) return;
  const e = S.at('snail', x, y, 52);
  const look = clamp(((you?.x ?? x) - x) / 160, -1, 1);
  const s = Math.sin(time * 1.2);
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = ctx.lineJoin = 'round';
  const ink = '#5a3038';
  const foot = cr([[-22, 0], [-12, -5], [4, -6], [13, -7], [18 - e * 3, -14 + e * 4], [24 - e * 4, -15 + e * 5], [27 - e * 5, -9 + e * 3], [25 - e * 3, -1], [16, 1], [-10, 1]], true, 6);
  ctx.fillStyle = '#ffd9b4';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.stroke(poly(foot));
  ctx.fill(poly(foot));
  for (const [k, l] of [[-1, 12], [1, 13]]) {
    const h = l * (1 - 0.72 * e);
    const bx = 22 - e * 4 + k * 2.6;
    const tip = [bx + k * 2 + look * 2 + s * 0.6, -14 + e * 5 - h];
    const L = cr([[bx, -12 + e * 4], [bx + k, -12 + e * 4 - h * 0.5], tip], false, 4);
    stroke(ctx, L, ink, 3.8);
    stroke(ctx, L, '#ffd9b4', 2);
    ctx.fillStyle = '#fffdf6';
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = ink;
    ctx.beginPath();
    ctx.arc(tip[0], tip[1], 3, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4a2c34';
    ctx.beginPath();
    ctx.arc(tip[0] + look * 1.1, tip[1] + 0.2, blink(time, 2) ? 0.4 : 1.5, 0, TAU);
    ctx.fill();
  }
  stroke(ctx, cr([[21, -6], [23, -4.8], [25, -6]], false, 4), ink, 1.2);
  ctx.fillStyle = 'rgba(255,130,120,0.5)';
  ctx.beginPath();
  ctx.ellipse(18.6, -6, 2, 1.3, 0, 0, TAU);
  ctx.fill();
  at(ctx, snailShell(), -4, -2 + 0.4 * s, 0.02 * s);
  candle(ctx, -4, -34 + 0.4 * s, time, 0.9);
  ctx.restore();
}

// ---------- The magpie's hole: everything that shines, and its chick ----------
const hoardPiece = () => piece('rg:hoard', [-52, -26, 52, 18], (P) => {
  // a nest of twigs round it
  for (let k = 0; k < 16; k++) {
    const x = -44 + k * 5.8;
    const L = [[x - 13, 9 + hash(k) * 4], [x, 4 + hash(k + 2) * 6], [x + 13, 8 - hash(k + 5) * 6]];
    P.stroke(cr(L, false, 4), '#3e2014', 4);
    P.stroke(cr(L, false, 4), k % 2 ? '#a06e42' : '#7c5030', 2.2);
  }
}, { lw: 0 });
const loot = (k) => piece(`rg:loot${k}`, [-13, -15, 13, 8], (P) => {
  const gold = lin(0, -6, 0, 6, [[0, '#fff0a8'], [1, '#dc9630']]);
  if (k === 0) {
    for (const [x, y] of [[-5, 3], [5, 3.4], [0, 0]]) {
      P.add(ell(x, y, 6, 3), gold, true);
      P.detail(ell(x, y - 0.5, 3.6, 1.5), 'rgba(160,90,20,0.45)');
    }
  } else if (k === 1) {
    const g = poly([[-6, -5], [6, -5], [9, 0], [0, 8], [-9, 0]]);
    P.add(g, lin(-8, 0, 8, 0, [[0, '#ffb8d0'], [0.5, '#ec5486'], [1, '#a82c62']]), true);
    P.detail(poly([[-6, -5], [0, -5], [-2, 0], [-9, 0]]), 'rgba(255,255,255,0.5)', { clip: g });
    P.stroke([[-9, 0], [9, 0]], 'rgba(120,20,60,0.5)', 1, { clip: g });
  } else if (k === 2) {
    P.stroke([...Array(21)].map((_, i) => [Math.cos((i / 20) * TAU) * 6, Math.sin((i / 20) * TAU) * 5.6]), '#8a5428', 4.4);
    P.stroke([...Array(21)].map((_, i) => [Math.cos((i / 20) * TAU) * 6, Math.sin((i / 20) * TAU) * 5.6]), '#ffdc74', 2.2);
    P.add(ell(0, -7.4, 3.6, 3.4), rad(-1, -8, 5, [[0, '#d8fff6'], [1, '#3aa8b0']]), true, { lc: '#1c5a66' });
  } else {
    P.add(ell(0, 0, 5, 5), rad(-1.6, -1.8, 7, [[0, '#ffffff'], [1, '#c8bce0']]), true, { lc: '#6a5c8c' });
  }
}, { out: '#8a5428', lw: 1.3 });
const chickPiece = (open) => piece(`rg:chick${open ? 1 : 0}`, [-18, -32, 18, 16], (P) => {
  const b = poly(cr([[0, -21], [9, -17], [13, -8], [12, 5], [0, 12], [-12, 5], [-13, -8], [-9, -17]], true, 6));
  P.add(b, rad(-3, -12, 24, [[0, '#8fa0e0'], [0.5, '#4d5498'], [1, '#312f62']]), true, { lw: 1.6 });
  P.detail(ell(0, 3, 9, 10), '#fbf1e6', { clip: b });
  for (const s of [-1, 1]) P.detail(ell(s * 4.8, -7.4, 5, 5.6), '#fbf1e6', { clip: b });
  for (const s of [-1, 1]) {
    P.detail(ell(s * 5, -8, 2.6, 3.1), '#28244a');
    P.detail(ell(s * 5 - 0.9, -9.4, 1.1, 1.2), '#ffffff');
    P.detail(ell(s * 9, -3.4, 2.4, 1.5), 'rgba(255,143,166,0.75)', { clip: b });
  }
  if (open) {
    P.add(poly(cr([[-3.8, -5], [0, -7.4], [3.8, -5], [0, -3.4]], true, 3)), '#ffcf78', true, { lw: 1.1, lc: '#8a4a34' });
    P.add(poly(cr([[-3, -3.6], [0, -2.6], [3, -3.6], [0, 1.4]], true, 3)), '#f2838c', true, { lw: 1.1, lc: '#8a4a34' });
  } else P.add(poly(cr([[-3.6, -5], [0, -7], [3.6, -5], [0, -0.4]], true, 3)), lin(0, -7, 0, 0, [[0, '#ffe6a4'], [1, '#f4ad4e']]), true, { lw: 1.1, lc: '#8a4a34' });
  // a ring, worn for a crown
  P.add(poly([[-8, -19], [-9.4, -28], [-4, -23.6], [0, -30], [4, -23.6], [9.4, -28], [8, -19]]), lin(0, -30, 0, -19, [[0, '#fff4bc'], [1, '#e8a436']]), true, { lw: 1.4, lc: '#8a5428' });
  P.detail(ell(0, -22, 1.8, 1.8), '#ec5486');
}, { out: '#22204a', lw: 1.6 });
// (its long tail, and a wing to flap, both with a magpie's blue-green shine)
const SHINE = [[0, '#9be8dc'], [0.45, '#3f8fb4'], [1, '#3a3b84']];
const chickTail = () => piece('rg:chicktail', [-8, -38, 8, 4], (P) => {
  const b = poly(cr([[-3, 0], [-4.4, -18], [-3, -31], [0, -35], [3.4, -30], [4.4, -16], [3, 0]], true, 5));
  P.add(b, lin(0, -35, 0, 0, SHINE), true, { lw: 1.4 });
  P.stroke(cr([[0, -32], [0.6, -16], [0, -2]], false, 5), 'rgba(20,30,70,0.5)', 1.1, { clip: b });
}, { out: '#22204a', lw: 1.4 });
const chickWing = () => piece('rg:chickwing', [-4, -8, 20, 12], (P) => {
  const b = poly(cr([[-1, -3], [7, -5], [16, -1], [17, 3], [11, 4.4], [10, 7.4], [4, 6.6], [-1, 4]], true, 5));
  P.add(b, lin(16, 0, 0, 0, SHINE), true, { lw: 1.4 });
  P.detail(ell(3, 0, 3.4, 2.4), '#fbf1e6', { clip: b });
}, { out: '#22204a', lw: 1.4 });
export function drawNest(ctx, N, time, e, dx) {
  // up it comes to see, every so often and whenever somebody's by
  const q = (time * 0.17) % 1;
  const up = Math.max(smoothU(e), smoothU(clamp((q - 0.34) / 0.07, 0, 1)) * (1 - smoothU(clamp((q - 0.78) / 0.07, 0, 1))));
  const calls = up > 0.8 && Math.sin(time * 5.2) > 0.35;
  const [cx, cy] = [2 + clamp(dx / 60, -3, 3), 25 - 13 * up - (calls ? 1.6 : 0)];
  const flap = calls ? 0.5 + 0.5 * Math.sin(time * 26) : 0;
  at(ctx, chickTail(), cx + 7, cy + 2, 0.5 + 0.1 * Math.sin(time * 2.6) + flap * 0.12);
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(cx + s * 11, cy - 5);
    ctx.scale(s, 1);
    at(ctx, chickWing(), 0, 0, 0.5 - up * 0.5 - flap * 0.9);
    ctx.restore();
  }
  at(ctx, chickPiece(calls), cx, cy, 0.05 * Math.sin(time * 2.6));
  at(ctx, hoardPiece(), 0, 22);
  [[0, -26, 20, 0], [1, 22, 19, 0.2], [2, -12, 24, -0.3], [3, 8, 25, 0], [0, 34, 25, 0.1], [3, -37, 25, 0], [1, 0, 33, -0.1]].forEach(([k, x, y, r], i) => {
    at(ctx, loot(k), x, y, r);
    const t = (time * 0.6 + i * 0.29) % 1;
    if (t < 0.3) star(ctx, x - 2, y - 4, 6 * Math.sin((t / 0.3) * Math.PI));
  });
}
// a soft four-armed twinkle
function star(ctx, x, y, r) {
  if (r < 0.3) return;
  glow(ctx, x, y, r * 1.7, '#fffbe0', 0.9);
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.lineTo(x + r, y);
  ctx.moveTo(x, y - r);
  ctx.lineTo(x, y + r);
  ctx.stroke();
}

// ---------- The bookworm's hole ----------
const wormPiece = (shut) => piece(`rg:worm${shut ? 1 : 0}`, [-32, -30, 20, 16], (P) => {
  // its quilt over its back, its head propped up behind the book
  for (const [x, y, r, c] of [[-22, 6, 7, '#f7a8b4'], [-14, 2, 9, '#8fb4ec'], [-6, 0, 9.4, '#fbe7b0']]) {
    P.add(ell(x, y, r, r), c, true, { lw: 1.4, lc: '#57426a' });
    P.detail(ell(x - 2, y - 3, r * 0.4, r * 0.24, -0.4), 'rgba(255,255,255,0.6)');
  }
  const h = ell(4, -8, 10.6, 10);
  P.add(h, rad(1, -12, 18, [[0, '#f4fbcf'], [0.5, '#b4da80'], [1, '#83bb70']]), true, { lw: 1.5 });
  P.add(poly(cr([[-6, -13], [-4, -19], [3, -22], [11, -19], [14, -12.6], [4, -15]], true, 5)), lin(0, -22, 0, -12, [[0, '#a48be0'], [1, '#6049a0']]), true, { lw: 1.4, lc: '#4a387e' });
  P.add(poly(cr([[-2, -20], [-9, -20], [-14, -13], [-13, -8], [-9, -13], [-3, -15]], true, 4)), '#8168c8', true, { lw: 1.4, lc: '#4a387e' });
  P.add(ell(-13.4, -6.6, 3.2, 3.2), '#fffdf8', true, { lw: 1.2, lc: '#7d6a9c' });
  for (const x of [0.6, 9.4]) {
    P.detail(ell(x, -7, 4, 4), 'rgba(240,252,255,0.5)', { stroke: '#c98a34', slw: 1.3 });
    if (shut) P.stroke(cr([[x - 2, -7], [x, -5.6], [x + 2, -7]], false, 4), '#3c2c34', 1.2);
    else {
      P.detail(ell(x + 0.2, -6, 1.6, 2), '#3c2c34');
      P.detail(ell(x - 0.3, -6.8, 0.6, 0.7), '#ffffff');
    }
  }
  P.detail(ell(-2.6, -2.6, 2, 1.2), 'rgba(255,143,143,0.6)', { clip: h });
  P.stroke(cr([[3.4, -1.8], [5, -0.8], [6.6, -1.8]], false, 4), '#5a3038', 1.1);
}, { out: '#35503f', lw: 1.5 });
const bookPiece = () => piece('rg:book', [-18, -8, 18, 14], (P) => {
  P.add(poly(cr([[-15, -3], [0, 0], [15, -3], [15, 9], [0, 12], [-15, 9]], true, 2)), lin(0, -3, 0, 12, [[0, '#ec6f80'], [1, '#9c3150']]), true, { lw: 1.5 });
  P.add(poly(cr([[-13, -5], [-6, -5.4], [0, -2], [6, -5.4], [13, -5], [13, -2], [0, 1.4], [-13, -2]], true, 3)), lin(0, -5, 0, 1, [[0, '#fffdf2'], [1, '#dcc9a0']]), true, { lw: 1.2 });
  P.detail(poly(cr([[0, 10], [-3, 6.6], [-1.6, 4.8], [0, 6], [1.6, 4.8], [3, 6.6]], true, 4)), '#ffe08a');
}, { out: '#5e2240', lw: 1.5 });
export function drawBooks(ctx, N, time, e) {
  const q = (time * 0.21) % 1;
  const nod = q > 0.62 && q < 0.8 && e < 0.5;
  candle(ctx, -38, 9, time, 0.8);
  at(ctx, wormPiece(nod || blink(time, 1)), 14, 14 + 0.5 * Math.sin(time * 1.6) + (nod ? 1.6 : 0), nod ? 0.06 : 0.02 * Math.sin(time * 1.1));
  glow(ctx, 20, 18, 22, '#fff0c0', 0.4 + e * 0.35);
  at(ctx, bookPiece(), 20, 18);
  // over goes a page
  const v = clamp((q - 0.06) / 0.12, 0, 1);
  if (v > 0 && v < 1) {
    const a = Math.PI * smoothU(v);
    ctx.fillStyle = '#fffdf2';
    ctx.strokeStyle = '#a88f74';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, 16);
    ctx.quadraticCurveTo(20 + Math.cos(a) * 7, 12 - Math.sin(a) * 12, 20 + Math.cos(a) * 13, 14 - Math.sin(a) * 9);
    ctx.lineTo(20 + Math.cos(a) * 13, 17 - Math.sin(a) * 9);
    ctx.quadraticCurveTo(20 + Math.cos(a) * 7, 16 - Math.sin(a) * 11, 20, 19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
