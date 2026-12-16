// The wood round Moonleaf Grove (layout.js BACK): deep blue air with light coming down through it, pale trunk behind pale
// trunk, and the mages who live higher up than anyone should. The still parts are painted once; mist, light, windows and the
// student who is learning to fly are drawn each frame.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, hash, both, glow, GOLD } from './paint.js';
import { phase } from '../phase.js';
import { line, dot } from '../livekit.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
const mod = (v, n) => ((v % n) + n) % n;
const ease = (u) => { const q = Math.min(1, Math.max(0, u)); return q * q * (3 - 2 * q); };
const SKY = ['#1e2c70', '#2c5298', '#4c9cbc', '#b8f0dc'];
const FAR = ['#8cc8d8', '#6aa6cc', '#5088bc'];
const MID = ['#6e92c8', '#4c6cae', '#3c5498', '#304280', '#26326a'];
const NEAR = ['#4a9ca4', '#307890', '#265a80', '#1f406c'];
const LEAF = ['#9ce4d4', '#62b8bc', '#3f8ca8', '#316c94'];

const sky = (w) => piece(`lo:b:sky:${w}`, [0, 0, w, 360], (P) => {
  P.detail(poly([[0, 0], [w, 0], [w, 360], [0, 360]]), lin(0, 0, 0, 360, [[0, SKY[0]], [0.35, SKY[1]], [0.72, SKY[2]], [1, SKY[3]]]));
  P.detail(ell(w * 0.55, 250, w * 0.5, 130), rad(w * 0.55, 250, w * 0.5, [[0, rgba('#e4f4ff', 0.6)], [1, rgba('#e4f4ff', 0)]]));
});
// a slab of light leaning down through the leaves
const shaft = () => piece('lo:b:shaft', [-140, 0, 140, 400], (P) => { P.detail(poly([[-26, 0], [26, 0], [110, 400], [-70, 400]]), lin(0, 0, 0, 400, [[0, rgba('#e8f6ff', 0.5)], [0.6, rgba('#d4ecff', 0.26)], [1, rgba('#d4ecff', 0)]]), { blur: 9 }); });
const mist = (k) => piece(`lo:b:mist:${k}`, [-200, -40, 200, 40], (P) => { for (let i = 0; i < 7; i++) { const x = -130 + i * 43; P.detail(ell(x, 12 * (hash(k * 5 + i) - 0.5), 60, 11 + 8 * hash(k + i * 2)), rgba('#d0f6ee', 0.3), { blur: 9 }); } });

// round leaves in a bank, far off: just their tops catching light
const bank = (P, x, y, R, C, seed, r = 9) => {
  P.detail(ell(x, y, R, R * 0.62), C[2]);
  for (let i = 0; i < R * 0.9; i++) { const q = i * 2.4 + seed; const d = Math.sqrt((i + 0.5) / (R * 0.9)) * R; const [px, py] = [x + Math.cos(q) * d, y + Math.sin(q) * d * 0.64]; P.detail(ell(px, py, r * (0.8 + 0.4 * hash(i + seed)), r * 0.86), py < y - R * 0.16 ? C[0] : py < y + R * 0.24 ? C[1] : C[2]); }
};
// ---- the far wood ----
const FW = 520;
const fartrees = (q) => piece(`lo:b:far:${q}`, [-60, -190, FW + 60, 400], (P) => {
  const T = [[40, 20, 2], [112, 13, 1], [196, 26, 2], [270, 12, 1], [338, 18, 2], [410, 15, 1], [478, 24, 2]];
  for (const depth of [1, 2]) for (const [i, [x0, w, k]] of T.entries()) {
    if (k !== depth) continue;
    const x = x0 + 26 * (hash(q * 7 + i * 1.3) - 0.5);
    const c = FAR[k];
    const b = P.detail(poly(ribbon(cr([[x, 410], [x + 6 * (hash(i + q) - 0.5), 200], [x + 10 * (hash(i * 3 + q) - 0.5), 0], [x, -120]], false, 6), (u) => w * (1.2 - 0.5 * u), { n: 1 })), c);
    P.stroke([[x - w * 0.36, 410], [x - w * 0.3, -110]], rgba('#c4ecec', 0.45), w * 0.24, { clip: b });
    for (let m = 0; m < 9; m++) { const y = -60 + m * 50 + 30 * hash(m * 3 + i); P.stroke([[x - w * 0.1, y], [x + w * 0.4, y + 2]], rgba('#447c9c', 0.36), 2.4, { clip: b }); }
    bank(P, x, -112, 44 + 16 * hash(i * 2 + q), [mixHex(FAR[0], '#ffffff', 0.35), FAR[0], FAR[1]], i + q * 9, 10);
  }
});
// ---- the mages up high ----
const MW = 640;
// where the windows are in each stretch: [x, y, w]; which trunk they're on; live lights go over these
const TOWNS = [
  { trunks: [[96, 66], [388, 84], [566, 46]], homes: [[0, 74, 1], [1, 162, 0.94]], windows: [[80, 94, 11], [112, 94, 11], [100, 190, 10], [374, 40, 13], [366, 182, 11], [410, 182, 11], [566, 70, 9], [562, 188, 9]] },
  { trunks: [[180, 92], [470, 58]], homes: [[0, 108, 0.96], [1, 48, 1.1]], windows: [[160, 128, 12], [202, 128, 12], [170, 44, 12], [164, 224, 12], [456, 68, 10], [486, 68, 10], [476, 170, 11]] },
  { trunks: [[58, 50], [300, 70], [540, 78]], homes: [[1, 134, 1], [2, 60, 0.96]], windows: [[58, 120, 9], [296, 54, 12], [284, 154, 11], [318, 154, 11], [522, 80, 11], [560, 80, 11], [552, 180, 12]] },
];
const high = (q) => piece(`lo:b:high:${q}`, [-110, -210, MW + 110, 400], (P) => {
  const T = TOWNS[q];
  const shape = (x, w) => poly(ribbon(cr([[x, 410], [x - 4, 260], [x + 5, 80], [x, -150]], false, 8), (u) => w * (1.3 - 0.5 * u), { n: 1 }));
  // a hanging bridge from one to the next, its lanterns on
  for (let i = 1; i < T.trunks.length; i++) {
    const [a, b] = [T.trunks[i - 1][0], T.trunks[i][0]];
    const y = [150, 96, 168][(q + i) % 3];
    const c = cr([[a, y], [lerp(a, b, 0.3), y + 19], [lerp(a, b, 0.7), y + 19], [b, y]], false, 8);
    P.stroke(c, MID[3], 5); P.stroke(c.map(([x, v]) => [x, v - 1.4]), MID[0], 1.6);
    P.stroke(c.map(([x, v]) => [x, v - 14]), MID[3], 1.6);
    for (let k = 3; k < c.length; k += 3) P.stroke([[c[k][0], c[k][1]], [c[k][0], c[k][1] - 14]], MID[3], 1.3);
    for (const u of [0.3, 0.52, 0.74]) { const e = c[Math.round(u * (c.length - 1))]; P.stroke([[e[0], e[1]], [e[0], e[1] + 7]], MID[3], 1.2); P.detail(ell(e[0], e[1] + 10, 2.8, 3.4), GOLD[1]); }
  }
  for (const [i, [x, w]] of T.trunks.entries()) {
    const b = P.detail(shape(x, w), lin(x - w * 0.6, 0, x + w * 0.6, 0, [[0, MID[0]], [0.4, MID[1]], [1, MID[3]]]));
    for (let m = 0; m < 14; m++) { const y = -90 + m * 35 + 20 * hash(m * 3 + i + q); const e = x + w * 0.7 * (hash(m * 7 + i) - 0.5); P.band(b, [[e - w * 0.2, y], [e, y + 2], [e + w * 0.2, y]], (u) => 4 * Math.sin(Math.PI * u), rgba(MID[4], 0.5)); }
    // steps going round it
    for (let m = 0; m < 16; m++) { const y = 330 - m * 21; const u = mod(m * 0.17 + i * 0.3, 1); if (u > 0.94 || u < 0.06) continue; const e = lerp(x - w * 0.56, x + w * 0.56, u); P.detail(poly([[e - 7, y], [e + 7, y - 4], [e + 7, y - 1], [e - 7, y + 3]]), MID[0]); P.detail(poly([[e - 7, y + 3], [e + 7, y - 1], [e + 6, y + 2], [e - 6, y + 6]]), rgba(MID[4], 0.6)); }
    bank(P, x, -138, w * 1.15, [LEAF[0], LEAF[1], LEAF[2]], i * 3 + q, 12);
    // a limb out to one side, its leaves hanging in the light
    for (const [d, y, l] of [[i % 2 ? 1 : -1, 4 + 26 * hash(i + q), 74], [i % 2 ? -1 : 1, 206 + 30 * hash(i * 2 + q), 52]]) {
      const c = cr([[x + d * w * 0.4, y + 26], [x + d * (w * 0.5 + l * 0.4), y + 8], [x + d * (w * 0.5 + l), y]], false, 8);
      P.detail(poly(ribbon(c, (u) => 9 - 6 * u, { n: 1 })), MID[2]); P.stroke(c.map(([a, e]) => [a, e - 2.4]), MID[0], 1.6);
      bank(P, x + d * (w * 0.5 + l), y - 6, 24, LEAF, i * 5 + q, 7); bank(P, x + d * (w * 0.5 + l * 0.5), y - 4, 17, LEAF, i * 7 + q, 6);
    }
  }
  // the homes that go right round a trunk: a drum of a house, a thatch of leaves, a rail to lean on
  for (const [i, [t, y, s]] of T.homes.entries()) {
    const [x, w0] = T.trunks[t]; const w = w0 * 0.92 * s;
    const C = [['#8c7cc4', '#6c5cac', '#54468c'], ['#5ca4bc', '#4484a8', '#34648c'], ['#b07cac', '#8c5c98', '#6c467c']][(i + q) % 3];
    P.detail(poly([[x - w, y + 38], [x + w, y + 38], [x + w * 0.7, y + 54], [x - w * 0.7, y + 54]]), MID[4]);
    const b = P.detail(poly([[x - w * 0.84, y], [x + w * 0.84, y], [x + w * 0.8, y + 40], [x - w * 0.8, y + 40]]), lin(x - w, 0, x + w, 0, [[0, '#a8bce0'], [0.5, '#8098cc'], [1, '#5a70b0']]));
    for (const u of [-0.5, 0, 0.5]) P.stroke([[x + u * w, y], [x + u * w, y + 40]], rgba(MID[3], 0.4), 1.4, { clip: b });
    const r = P.detail(poly(cr([[x - w * 1.16, y + 5], [x - w * 0.6, y - 18], [x - 4, y - 44 * s], [x + 4, y - 44 * s], [x + w * 0.6, y - 18], [x + w * 1.16, y + 5], [x, y + 1]], true, 5)), lin(x - w, 0, x + w, 0, [[0, C[0]], [0.5, C[1]], [1, C[2]]]));
    for (const v of [0.34, 0.62, 0.86]) P.stroke(cr([[x - w * 1.16 * v, y - 44 * s * (1 - v) + 6 * v], [x, y - 44 * s * (1 - v) + 9 * v], [x + w * 1.16 * v, y - 44 * s * (1 - v) + 6 * v]], false, 6), rgba(C[2], 0.7), 2, { clip: r });
    P.stroke([[x - w * 1.1, y + 3], [x - w * 0.6, y - 18], [x - 5, y - 42 * s]], rgba('#dff4ff', 0.55), 2, { clip: r });
    P.stroke([[x - w * 1.02, y + 38], [x + w * 1.02, y + 38]], FAR[0], 2.2); P.stroke([[x - w, y + 28], [x + w, y + 28]], MID[0], 1.4); for (let k = -4; k <= 4; k++) P.stroke([[x + (k * w) / 4, y + 28], [x + (k * w) / 4, y + 38]], MID[0], 1.2);
  }
  // the windows' frames and little roofs; somebody's washing; a balcony
  const housed = (x, y) => T.homes.some(([t, v]) => Math.abs(T.trunks[t][0] - x) < 60 && y > v && y < v + 40);
  for (const [i, [x, y, w]] of T.windows.entries()) {
    if (housed(x, y)) { P.detail(ell(x, y, w * 0.74, w), MID[4]); P.detail(ell(x, y, w * 0.6, w * 0.86), '#33447e'); continue; }
    P.detail(ell(x, y, w * 0.84, w * 1.1), MID[4]);
    P.detail(poly(cr([[x - w * 1.5, y - w * 0.7], [x, y - w * 1.9], [x + w * 1.5, y - w * 0.7], [x, y - w]], true, 4)), [MID[2], '#6a5aa4', '#4878a4'][i % 3]);
    P.stroke([[x - w * 1.3, y - w * 0.8], [x - w * 0.2, y - w * 1.7]], rgba(FAR[0], 0.8), 1.5);
    if (i % 2) { P.detail(poly([[x - w * 1.5, y + w * 1.2], [x + w * 1.5, y + w * 1.2], [x + w, y + w * 1.9], [x - w, y + w * 1.9]]), MID[3]); P.stroke([[x - w * 1.5, y + w * 1.2], [x + w * 1.5, y + w * 1.2]], FAR[1], 1.6); }
    P.detail(ell(x, y, w * 0.62, w * 0.9), '#33447e');
  }
});
const litwindow = () => piece('lo:b:lit', [-10, -13, 10, 13], (P) => { const g = P.detail(ell(0, 0, 8, 11.6), rad(0, 2, 12, [[0, GOLD[0]], [0.6, GOLD[1]], [1, GOLD[2]]])); P.stroke([[0, -13], [0, 13]], rgba('#7a5a6c', 0.6), 1.4, { clip: g }); P.stroke([[-9, 0], [9, 0]], rgba('#7a5a6c', 0.6), 1.4, { clip: g }); });
// the student, learning: a small shape with a hat and too much scarf
const student = () => piece('lo:b:student', [-28, -30, 30, 12], (P) => {
  const c = '#2c3a74';
  P.stroke([[-14, 4], [24, 1]], '#5a4a78', 2.6);
  P.detail(poly(cr([[-12, 1], [-24, -2], [-27, 4], [-23, 9], [-12, 7]], true, 4)), '#b4a080');
  P.detail(poly(cr([[-7, 2], [-5, -10], [3, -13], [8, -8], [7, 3], [0, 5]], true, 4)), c);
  P.detail(ell(5, -15, 5, 5), '#d8c4dc'); P.detail(poly([[-4, -17], [13, -19], [12, -16.6], [-3, -14.8]]), c); P.detail(poly(cr([[0, -18], [4, -26], [1, -30], [9, -25], [10, -18.6]], true, 3)), c);
  P.stroke([[5, -5], [14, 1]], c, 2.8); P.stroke([[2, 3], [5, 10]], c, 2.8);
});
// ---- just behind the lane ----
const BW = 420;
const bankTop = (q, x) => 12 * Math.sin((x / BW) * TAU) + 5 * Math.sin((x / BW) * TAU * 3 + 1) * Math.sin((x / BW) * Math.PI) ** 2;
const ferns = (q) => piece(`lo:b:ferns:${q}`, [-50, -100, BW + 50, 400], (P) => {
  const X = []; for (let x = -4; x <= BW + 4; x += 8) X.push([x, bankTop(q, x)]);
  for (let i = 0; i < 15; i++) {
    const x = 8 + i * 28 + 12 * hash(q * 5 + i); const y = bankTop(q, x) + 12; const h = 34 + 34 * hash(q * 3 + i * 1.7); const d = hash(i * 3 + q) > 0.5 ? 1 : -1;
    if (hash(i * 7 + q) > 0.42) { const c = cr([[x, y], [x + d * 6, y - h * 0.6], [x + d * 22, y - h]], false, 8); P.stroke(c, NEAR[1], 2.4); for (let k = 2; k < c.length; k += 1) { const u = k / c.length; const l = 13 * Math.sin(Math.PI * (0.2 + 0.75 * u)); for (const s of [-1, 1]) P.stroke([c[k], [c[k][0] + s * l * 0.8 + d * 2, c[k][1] + l * 0.3 - 2]], s * d > 0 ? NEAR[0] : NEAR[1], 2.4); } } else { P.stroke(cr([[x, y], [x - d * 3, y - h * 0.5], [x, y - h]], false, 5), NEAR[1], 2.4); for (const [u, a] of [[1, -1.57], [0.72, -0.5], [0.6, -2.6], [0.4, -0.3]]) { const [px, py] = [x + Math.cos(a) * 8, y - h * u + Math.sin(a) * 6]; P.detail(ell(px, py, 8.4, 7.6), NEAR[1]); P.detail(ell(px - 1.4, py - 1.6, 6, 5), NEAR[0]); } }
  }
  P.detail(poly([...X, [BW + 4, 410], [-4, 410]]), lin(0, -10, 0, 120, [[0, NEAR[1]], [0.4, NEAR[2]], [1, NEAR[3]]]));
  P.stroke(X.map(([x, y]) => [x, y + 1.6]), rgba('#8ad0d0', 0.6), 3);
});
export const farPieces = () => [shaft(), mist(0), mist(1), litwindow(), student(), ...[0, 1, 2].flatMap((q) => [fartrees(q), high(q), ferns(q)])];

export function drawFar(ctx, cam, width, height, time, map, L) {
  const night = map.night ?? 0;
  const rise = L.H - height - cam.y; // how far the camera has climbed
  const put = (pc, x, y, s = 1, sy = s, r = 0) => {
    ctx.save();
    ctx.translate(x, y);
    if (r) ctx.rotate(r);
    if (s !== 1 || sy !== 1) ctx.scale(s, sy);
    both(ctx, pc);
    ctx.restore();
  };
  const dark = (a) => { if (night < 0.01) return; ctx.fillStyle = `rgba(12,16,62,${a * night})`; ctx.fillRect(0, 0, width, height); };
  put(sky(Math.ceil(width)), 0, 0, 1, height / 360);
  dark(0.74);
  if (night > 0.02) for (let k = 0; k < 40; k++) dot(ctx, mod(k * 83.7 - cam.x * 0.02, width), 6 + 210 * hash(k * 2.9), 0.8 + hash(k * 5), 0.8 + hash(k * 5), rgba('#eaf4ff', night * (0.3 + 0.6 * Math.abs(Math.sin(time * (0.4 + 0.5 * hash(k)) + k)))));
  // ---- the far wood ----
  {
    const go = cam.x * F[1];
    const y = 20 + rise * F[1];
    for (let k = Math.floor((go - 60) / FW); k * FW - go < width + 60; k++) put(fartrees(mod(k, 3)), k * FW - go, y);
    dark(0.36);
  }
  // light coming down between them, opening and closing
  for (let k = 0; k < 4; k++) {
    const x = mod(k * 211 + 60 - cam.x * 0.09, width + 320) - 160;
    ctx.save();
    ctx.globalAlpha *= (0.5 + 0.5 * Math.sin(time * (0.16 + 0.05 * k) + k * 2.1)) * (1 - 0.62 * night) * 0.9;
    put(shaft(), x, -20 + rise * 0.03, 1 + 0.3 * hash(k), height / 350);
    ctx.restore();
    for (let i = 0; i < 4; i++) { const u = mod(time * 0.035 * (1 + hash(i + k)) + hash(k * 4 + i), 1); dot(ctx, x + 6 + 50 * (1 - u) * hash(i * 3 + k) + 8 * Math.sin(time * 0.6 + i), height * (0.94 - 0.9 * u), 1.2, 1.2, rgba('#f4fbff', 0.75 * Math.sin(Math.PI * u))); }
  }
  for (let k = 0; k < 5; k++) {
    const x = mod(k * 260 + phase(map, `loose:mist${k}`, time, 4 + 3 * hash(k)) - cam.x * 0.1, width + 440) - 220;
    ctx.save();
    ctx.globalAlpha *= (0.7 + 0.3 * Math.sin(time * 0.2 + k * 2)) * (1 - 0.55 * night);
    put(mist(k % 2), x, 120 + 150 * hash(k * 1.9 + 2) + rise * 0.1);
    ctx.restore();
  }
  // ---- the mages up high ----
  {
    const go = cam.x * F[2];
    const y = 10 + rise * F[2];
    for (let k = Math.floor((go - 110) / MW); k * MW - go < width + 110; k++) {
      const x = k * MW - go;
      const q = mod(k * 2 + 1, 3);
      put(high(q), x, y);
    }
    dark(0.3);
    // the windows over the dark: somebody goes to bed, somebody gets up
    for (let k = Math.floor((go - 110) / MW); k * MW - go < width + 110; k++) {
      const x = k * MW - go;
      TOWNS[mod(k * 2 + 1, 3)].windows.forEach(([wx, wy, w], i) => {
        const on = ease((Math.sin(time * (0.11 + 0.05 * hash(k * 3 + i)) + i * 2.4 + k) + 0.5) * 3);
        if (on < 0.02 || x + wx < -30 || x + wx > width + 30) return;
        ctx.save();
        ctx.globalAlpha *= on;
        glow(ctx, x + wx, y + wy, w * 2.6, '#ffd890', 0.36 + 0.3 * night);
        put(litwindow(), x + wx, y + wy, (w * 0.62) / 8);
        ctx.restore();
      });
    }
  }
  // the student. Nearly. Nearly.
  {
    const u = mod(time / 34 + 0.35, 1);
    const go = u < 0.5 ? 1 : -1;
    const q = u < 0.5 ? u * 2 : 2 - u * 2;
    const x = lerp(-60, width + 60, q);
    const y = 84 + rise * 0.1 + 22 * Math.sin(time * 1.3) + 9 * Math.sin(time * 3.1) - 18 * Math.sin(q * Math.PI);
    put(student(), x, y, go * 0.95, 0.95, go * (0.16 * Math.cos(time * 1.3) + 0.1 * Math.sin(time * 5.2)));
    for (let i = 1; i < 7; i++) dot(ctx, x - go * (26 + i * 8), y + 5 + 5 * Math.sin(time * 1.3 - i * 0.4), 1.7 - i * 0.2, 1.7 - i * 0.2, rgba(i % 2 ? '#ffe8a8' : '#ffffff', 0.9 - i * 0.12));
  }
  // ---- just behind the lane ----
  {
    const go = cam.x * F[3];
    const y = 250 + rise * F[3];
    for (let k = Math.floor((go - 50) / BW); k * BW - go < width + 50; k++) put(ferns(mod(k, 3)), k * BW - go, y);
    dark(0.24);
    for (let k = 0; k < 12; k++) { const u = mod(time * (0.05 + 0.04 * hash(k)) + hash(k * 3), 1); const x = mod(k * 97 - go + 14 * Math.sin(time * 0.5 + k), width + 40) - 20; const r = 1.4 + hash(k * 2); const a = Math.sin(Math.PI * u); glow(ctx, x, y - 4 - 90 * u, 7 * r, k % 3 ? '#a8f0e0' : '#ffe0a0', 0.5 * a); dot(ctx, x, y - 4 - 90 * u, r * 0.7, r * 0.7, rgba('#ffffff', 0.9 * a)); }
  }
  void line;
}
