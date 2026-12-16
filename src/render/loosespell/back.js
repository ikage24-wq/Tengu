// The wood round Moonleaf Grove (layout.js BACK), just as the moon comes up: lilac air going to seafoam, pale trunk behind
// pale trunk, and the mages who live higher up than anyone should. The still parts are painted once; mist, light, windows
// and the broom that practises by itself are drawn each frame. No window here is ever dark: one with nobody in is pale.
import { piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, hash, both, glow, heap, GOLD, OAK, ROSE, CREAM } from './paint.js';
import { hazy } from '../farkit.js';
import { phase } from '../phase.js';
import { dot } from '../livekit.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
const mod = (v, n) => ((v % n) + n) % n;
const ease = (u) => { const q = Math.min(1, Math.max(0, u)); return q * q * (3 - 2 * q); };
const SKY = ['#a3aae8', '#b9c8f0', '#cfe6f2', '#f2f7e2'];
const FAR = ['#d6e6f4', '#c2d6f0', '#b2c6ea'];
const MID = ['#d2d8f6', '#b9c2ee', '#a2ade0', '#8f99d2'];
const LEAF = ['#e2f5ea', '#bfe3e0', '#9ccad8'];
const NEAR = ['#bfe6da', '#97cdd0', '#7db2cb', '#6f9fc4'];

const sky = (w) => piece(`lo:b:sky:${w}`, [0, 0, w, 360], (P) => {
  const all = poly([[0, 0], [w, 0], [w, 360], [0, 360]]);
  P.detail(all, lin(0, 0, 0, 360, [[0, SKY[0]], [0.36, SKY[1]], [0.74, SKY[2]], [1, SKY[3]]]));
  P.detail(all, rad(w * 0.56, 236, w * 0.56, [[0, rgba('#fffbe6', 0.85)], [0.4, rgba('#fffbe6', 0.4)], [1, rgba('#fffbe6', 0)]]));
});
// light leaning down through the leaves; mist lying between the trunks
const shaft = () => piece('lo:b:shaft', [-140, 0, 140, 400], (P) => { P.detail(poly([[-26, 0], [26, 0], [104, 400], [-64, 400]]), lin(0, 0, 0, 400, [[0, rgba('#fffdf0', 0.5)], [0.6, rgba('#fffdf0', 0.24)], [1, rgba('#fffdf0', 0)]]), { blur: 12 }); });
const mist = (k) => piece(`lo:b:mist:${k}`, [-220, -46, 220, 46], (P) => { for (let i = 0; i < 6; i++) { const x = -130 + i * 52; const r = 66 + 14 * hash(i + k); P.detail(ell(x, 10 * (hash(k * 5 + i) - 0.5), r * 0.8, 10), rgba('#f4fdf6', 0.2), { blur: 11 }); } });

// ---- the far wood ----
const FW = 520;
const fartrees = (q) => piece(`lo:b:far:${q}`, [-70, -220, FW + 70, 400], (P) => {
  hazy(P, [-70, -220, FW + 70, 400], 1, (Q) => {
    for (const [i, [x0, w, k]] of [[60, 17, 2], [196, 26, 1], [318, 14, 2], [440, 23, 1]].sort((a, b) => b[2] - a[2]).entries()) {
      const x = x0 + 30 * (hash(q * 7 + i * 1.3) - 0.5);
      const c = cr([[x, 410], [x + 8 * (hash(i + q) - 0.5), 200], [x + 12 * (hash(i * 3 + q) - 0.5), 0], [x, -130]], false, 8);
      const b = Q.detail(poly(ribbon(c, (u) => w * (1.25 - 0.5 * u), { n: 1 })), lin(x - w * 0.6, 0, x + w * 0.6, 0, [[0, mixHex(FAR[k - 1], '#ffffff', 0.4)], [1, FAR[k]]]));
      Q.stroke(c.map(([a, e]) => [a - w * 0.3, e]), rgba('#ffffff', 0.4), w * 0.24, { clip: b, blur: 1.4 });
      heap(Q, x, -136, 46 + 18 * hash(i * 2 + q), 30, 13, 26, ['#eaf8f0', '#d0eaea', '#b8d6ea'], i + q * 4, { shade: '#a4bce4', gloss: 0.4 });
    }
  });
});

// ---- the mages up high ----
const MW = 640;
// each stretch: its trunks [x, w]; the homes on them [which trunk, how far down, size, which kind]
const TOWNS = [
  { trunks: [[110, 62], [430, 76]], homes: [[0, 96, 1, 'drum'], [1, 178, 1, 'cap']], limb: [1, 1, 12, 92] },
  { trunks: [[236, 82], [560, 48]], homes: [[0, 120, 1.06, 'cap'], [1, 60, 1, 'pod']], limb: [0, -1, 18, 96] },
  { trunks: [[70, 46], [372, 74]], homes: [[1, 128, 1, 'drum'], [0, 186, 0.9, 'pod']], limb: [1, 1, 26, 84] },
];
// where a home's windows are, from its own middle: [x, y, size]
// (one window to a house, never two side by side: with the gallery under them they'd be a face)
const WINDOWS = { drum: [[15, 22, 9]], cap: [[0, 24, 10]], pod: [[0, 30, 8.6]] };
const homesOf = (q) => TOWNS[q].homes.map(([t, y, s, kind], i) => { const [x, w] = TOWNS[q].trunks[t]; return { x: kind === 'pod' ? x + (i % 2 ? 1 : -1) * (w * 0.5 + 44) : x, y, s, kind, w, tx: x }; });
const windowsOf = (q) => homesOf(q).flatMap((h) => WINDOWS[h.kind].map(([x, y, r]) => [h.x + x * h.s, h.y + y * h.s, r * h.s]));

function home(P, { x, y, s, kind }, i) {
  const at = ([a, b]) => [x + a * s, y + b * s];
  const C = [['#f0d4ea', '#d8b4e2', '#b898d6'], ['#cdeee6', '#a6d6dc', '#8ab8d4'], ['#f8dcd4', '#ecbcc8', '#cc9cc8']][i % 3];
  const wall = (pts, w) => { const b = P.detail(poly(cr(pts.map(at), true, 6)), lin(x - w * s, 0, x + w * s, 0, [[0, '#fffdf6'], [0.55, '#ece8fa'], [1, '#c6c6ee']])); P.detail(ell(...at([w * 0.5, 40]), w * 0.7 * s, 12 * s), rgba('#a8a4e0', 0.4), { clip: b, blur: 4 }); return b; };
  if (kind === 'pod') {
    // a round one, hung from a limb like a lantern
    P.stroke([at([0, -30]), at([0, 4])], MID[3], 2);
    wall([[-19, 12], [0, 6], [19, 12], [23, 30], [15, 47], [0, 52], [-15, 47], [-23, 30]], 23);
    const r = P.detail(poly(cr([[-27, 16], [-19, 4], [-6, -5], [0, -12], [6, -5], [19, 4], [27, 16], [0, 11]].map(at), true, 5)), lin(x - 26 * s, y - 10 * s, x + 26 * s, y + 16 * s, [[0, C[0]], [0.5, C[1]], [1, C[2]]]));
    P.detail(ell(...at([-9, 2]), 9 * s, 4 * s, -0.6), rgba('#ffffff', 0.55), { clip: r, blur: 2 });
    return;
  }
  // a gallery round the trunk, the house on it
  const g = P.detail(poly(cr([[-52, 43], [0, 46], [52, 43], [46, 50], [22, 60], [0, 63], [-22, 60], [-46, 50]].map(at), true, 5)), lin(0, y + 43 * s, 0, y + 63 * s, [[0, MID[1]], [1, MID[3]]]));
  P.stroke([at([-50, 44.5]), at([0, 47]), at([50, 44.5])], rgba('#ffffff', 0.7), 2, { clip: g });
  if (kind === 'drum') wall([[-36, 4], [36, 4], [34, 44], [0, 47], [-34, 44]], 36); else wall([[-25, 2], [25, 2], [29, 30], [24, 45], [0, 48], [-24, 45], [-29, 30]], 28);
  if (kind === 'drum') { const d = P.detail(poly(cr([[-23, 46], [-23, 28], [-19, 20], [-13, 17], [-7, 20], [-3, 28], [-3, 46]].map(at), false, 5)), lin(...at([-23, 0]), ...at([-3, 0]), [[0, '#d8c0e8'], [1, '#b8a4dc']])); P.stroke([at([-13, 18]), at([-13, 46])], rgba('#ffffff', 0.5), 1.2, { clip: d }); P.detail(ell(...at([-7, 33]), 1.5, 1.5), GOLD[1]); }
  const top = kind === 'drum' ? [[-50, 9], [-34, -7], [-14, -24], [0, -38], [14, -24], [34, -7], [50, 9], [24, 13], [0, 14], [-24, 13]] : [[-41, 10], [-28, -8], [-14, -30], [6, -50], [22, -46], [13, -38], [16, -20], [28, -8], [41, 10], [20, 14], [0, 15], [-20, 14]];
  const r = P.detail(poly(cr(top.map(at), true, 6)), lin(x - 40 * s, y - 30 * s, x + 40 * s, y + 14 * s, [[0, C[0]], [0.5, C[1]], [1, C[2]]]));
  P.detail(ell(...at([-15, -10]), 17 * s, 7 * s, -0.8), rgba('#ffffff', 0.5), { clip: r, blur: 3.4 });
  P.detail(ell(...at([18, 12]), 32 * s, 8 * s), rgba(C[2], 0.8), { clip: r, blur: 3 });
  // a short rail
  for (const d of [-1, 1]) { P.stroke([at([d * 51, 44]), at([d * 51, 34])], MID[1], 1.6); P.stroke([at([d * 51, 34.5]), at([d * (kind === 'drum' ? 35 : 29), 34.5])], MID[1], 1.5); }
}
const high = (q) => piece(`lo:b:high:${q}`, [-130, -230, MW + 130, 400], (P) => {
  const T = TOWNS[q];
  // a hanging bridge from one tree to the other, a few lights along it
  {
    const [a, b] = [T.trunks[0][0], T.trunks[1][0]];
    const y = [196, 170, 214][q];
    const c = cr([[a, y], [lerp(a, b, 0.3), y + 20], [lerp(a, b, 0.7), y + 20], [b, y]], false, 10);
    P.stroke(c, MID[2], 5); P.stroke(c.map(([x, v]) => [x, v - 1.6]), '#eef0ff', 1.6); P.stroke(c.map(([x, v]) => [x, v - 15]), MID[2], 1.4);
    for (let k = 4; k < c.length - 2; k += 4) P.stroke([c[k], [c[k][0], c[k][1] - 15]], MID[2], 1.2);
    for (const u of [0.34, 0.66]) { const e = c[Math.round(u * (c.length - 1))]; P.stroke([[e[0], e[1]], [e[0], e[1] + 7]], MID[2], 1.2); P.detail(ell(e[0], e[1] + 11, 8, 8), rad(e[0], e[1] + 11, 8, [[0, rgba('#ffeeb4', 0.8)], [1, rgba('#ffeeb4', 0)]])); P.detail(ell(e[0], e[1] + 11, 3, 3.8), GOLD[1]); }
  }
  // one limb, its leaves hanging in the light
  {
    const [t, d, y, l] = T.limb;
    const [x, w] = T.trunks[t];
    const c = cr([[x + d * w * 0.1, y + 38], [x + d * (w * 0.5 + l * 0.4), y + 10], [x + d * (w * 0.5 + l), y]], false, 8);
    P.detail(poly(ribbon(c, (u) => 12 - 8 * u, { n: 1 })), MID[1]);
    heap(P, x + d * (w * 0.5 + l), y - 8, 34, 17, 10, 17, LEAF, t + q * 3 + 1, { shade: '#86acd0', gloss: 0.5 });
  }
  homesOf(q).forEach((h, i) => {
    if (h.kind === 'pod') { const d = Math.sign(h.x - h.tx); const c = cr([[h.tx + d * h.w * 0.1, h.y + 4], [lerp(h.tx, h.x, 0.6), h.y - 24], [h.x + d * 14, h.y - 30]], false, 8); P.detail(poly(ribbon(c, (u) => 11 - 7 * u, { n: 1 })), MID[1]); heap(P, h.x + d * 20, h.y - 34, 20, 11, 8, 12, LEAF, i + q, { shade: '#86acd0', gloss: 0.5 }); }
  });
  for (const [i, [x, w]] of T.trunks.entries()) {
    const c = cr([[x, 410], [x - 4, 260], [x + 5, 80], [x, -150]], false, 10);
    const W = (u) => w * (1.35 - 0.55 * u);
    const b = P.detail(poly(ribbon(c, W, { n: 1 })), lin(x - w * 0.62, 0, x + w * 0.62, 0, [[0, MID[0]], [0.5, MID[1]], [1, MID[2]]]));
    P.stroke(c.map(([a, e], k) => [a - W(k / (c.length - 1)) * 0.3, e]), rgba('#ffffff', 0.4), w * 0.24, { clip: b, blur: w * 0.08 });
    P.stroke(c.map(([a, e], k) => [a + W(k / (c.length - 1)) * 0.44, e]), rgba(MID[3], 0.5), w * 0.3, { clip: b, blur: w * 0.1 });
    for (let m = 0; m < 5; m++) { const y = -70 + m * 92 + 40 * hash(m * 3 + i + q); const e = x + w * 0.6 * (hash(m * 7 + i) - 0.5); P.band(b, [[e - w * 0.17, y], [e, y + 2], [e + w * 0.17, y]], (u) => 3.4 * Math.sin(Math.PI * u), rgba(MID[3], 0.45)); }
    heap(P, x, -146, w * 1.2, 40, 16, 34, LEAF, i * 3 + q, { shade: '#86acd0', gloss: 0.5 });
  }
  homesOf(q).forEach((h, i) => home(P, h, i + q));
  // the windows: pale when there's nobody in
  for (const [x, y, w] of windowsOf(q)) { P.detail(ell(x, y, w * 0.86, w * 1.12), '#ffffff'); P.detail(ell(x, y, w * 0.64, w * 0.9), lin(0, y - w, 0, y + w, [[0, '#ccd6f8'], [1, '#eaf0fc']])); }
});
const litwindow = () => piece('lo:b:lit', [-10, -13, 10, 13], (P) => { const g = P.detail(ell(0, 0, 8, 11.4), rad(0, 2, 12, [[0, GOLD[0]], [0.6, GOLD[1]], [1, GOLD[2]]])); P.stroke([[0, -13], [0, 13]], rgba(GOLD[4], 0.4), 1.3, { clip: g }); P.stroke([[-9, 0], [9, 0]], rgba(GOLD[4], 0.4), 1.3, { clip: g }); });
// Somebody's broom, out practising by itself, in the scarf they knitted it: (0, 0) its middle, going east
const lonebroom = () => piece('lo:b:broom', [-34, -14, 34, 14], (P) => {
  const b = P.detail(poly(cr([[-10, -2.6], [-18, -6], [-30, -7.4], [-28, -1], [-32, 4], [-26, 7], [-16, 6], [-10, 2.6]], true, 5)), lin(0, -7, 0, 7, [[0, GOLD[1]], [1, '#f0c090']]));
  for (const v of [-3, 0.4, 3.4]) P.stroke([[-10, v * 0.4], [-29, v * 1.5]], rgba(GOLD[4], 0.35), 1, { clip: b });
  P.detail(poly(ribbon(cr([[-12, 0], [8, -1], [30, -4]], false, 8), (u) => 3.8 - 1.2 * u, { n: 1 })), lin(-10, -3, 20, 3, [[0, OAK[1]], [1, OAK[2]]]));
  P.stroke([[-10.4, -3], [-10.4, 3]], ROSE[2], 3);
});

// ---- just behind the lane ----
const BW = 420;
const bankTop = (x) => 12 * Math.sin((x / BW) * Math.PI * 2) + 5 * Math.sin((x / BW) * Math.PI * 6 + 1) * Math.sin((x / BW) * Math.PI) ** 2;
const ferns = (q) => piece(`lo:b:ferns:${q}`, [-70, -110, BW + 70, 400], (P) => {
  const X = []; for (let x = -60; x <= BW + 60; x += 6) X.push([x, bankTop(x)]);
  // low soft bushes, a fern or two unrolling between them, a tall pale flower shut for the day
  const fern = (x, y, h, d, c) => {
    const s = cr([[x, y], [x + d * 4, y - h * 0.6], [x + d * 17, y - h], [x + d * 28, y - h * 0.86]], false, 8);
    for (let k = 4; k < s.length - 1; k += 2) { const u = k / s.length; const l = 17 * Math.sin(Math.PI * (0.16 + 0.78 * u)); for (const e of [-1, 1]) P.detail(poly(ribbon([s[k], [s[k][0] + e * l * 0.7 + d * 2, s[k][1] + l * 0.1], [s[k][0] + e * l + d * 2, s[k][1] + l * 0.5]], (v) => 4.4 * (1 - v) + 0.4, { n: 4 })), c); }
    P.stroke(s, mixHex(c, NEAR[3], 0.3), 2);
  };
  const moonflower = (x, y, h, d) => {
    const s = cr([[x, y], [x - d * 3, y - h * 0.5], [x + d * 5, y - h]], false, 8);
    P.stroke(s, NEAR[1], 3.4); P.stroke(s.map(([a, b]) => [a - 0.8, b]), NEAR[0], 1);
    const [fx, fy] = s.at(-1);
    for (const e of [-1, 1]) P.detail(ell(fx + e * 5.4, fy - 9, 6.4, 12, e * 0.22), lin(0, fy - 20, 0, fy + 2, [[0, '#ffffff'], [1, '#c8d4f4']]));
    P.detail(ell(fx, fy - 9, 7.4, 13), lin(0, fy - 22, 0, fy + 4, [[0, '#ffffff'], [0.6, '#f0f0fe'], [1, '#ccd2f4']]));
    P.detail(poly(cr([[fx - 8, fy + 1], [fx, fy + 6], [fx + 8, fy + 1], [fx, fy - 2]], true, 4)), NEAR[1]);
  };
  const A = hash(q * 3.1) * 40;
  fern(40 + A, bankTop(40 + A) + 8, 56, 1, NEAR[1]); fern(244 + A, bankTop(244 + A) + 8, 64, -1, NEAR[1]);
  moonflower(q % 2 ? 176 : 330, bankTop(q % 2 ? 176 : 330) + 6, 60 + 14 * hash(q), q % 2 ? 1 : -1);
  for (const [x, rx, ry] of [[112 + A * 0.5, 44, 17], [300 - A * 0.5, 50, 20], [392 - A, 22, 12]]) heap(P, x, bankTop(x) - ry * 0.5 + 4, rx, ry, 13, ry * 1.06, NEAR, x + q, { shade: NEAR[3], gloss: 0.5 });
  const bank = P.detail(poly([...X.filter(([x]) => x > -1 && x < BW + 1), [BW + 1, bankTop(BW)], [BW + 1, 410], [-1, 410], [-1, bankTop(0)]]), lin(0, -14, 0, 150, [[0, '#a4d6d2'], [0.3, NEAR[1]], [1, NEAR[2]]]));
  P.stroke(X.map(([x, y]) => [x, y + 3]), '#c6ead8', 8, { clip: bank, blur: 2.4 });
});
export const farPieces = () => [shaft(), mist(0), mist(1), litwindow(), lonebroom(), ...[0, 1, 2].flatMap((q) => [fartrees(q), high(q), ferns(q)])];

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
  const dark = (a, c = '40,44,116') => { if (night < 0.01) return; ctx.fillStyle = `rgba(${c},${a * night})`; ctx.fillRect(0, 0, width, height); };
  put(sky(Math.ceil(width)), 0, 0, 1, height / 360);
  dark(0.72);
  // (the moon is up there somewhere behind the leaves)
  if (night > 0.01) { const g = ctx.createRadialGradient(width * 0.56, height * 0.66, 0, width * 0.56, height * 0.66, width * 0.5); g.addColorStop(0, rgba('#a8b8ff', 0.42 * night)); g.addColorStop(0.5, rgba('#8e98ee', 0.2 * night)); g.addColorStop(1, rgba('#8e98ee', 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, width, height); }
  if (night > 0.02) for (let k = 0; k < 34; k++) dot(ctx, mod(k * 83.7 - cam.x * 0.02, width), 6 + 210 * hash(k * 2.9), 0.7 + 0.8 * hash(k * 5), 0.7 + 0.8 * hash(k * 5), rgba('#f4f6ff', night * (0.3 + 0.6 * Math.abs(Math.sin(time * (0.4 + 0.5 * hash(k)) + k)))));
  // ---- the far wood ----
  {
    const go = cam.x * F[1];
    const y = 20 + rise * F[1];
    for (let k = Math.floor((go - 70) / FW); k * FW - go < width + 70; k++) put(fartrees(mod(k, 3)), k * FW - go, y);
    dark(0.36);
  }
  // light coming down between them, opening and closing
  for (let k = 0; k < 3; k++) {
    const x = mod(k * 320 + 60 - cam.x * 0.09, width + 320) - 160;
    ctx.save();
    ctx.globalAlpha *= (0.5 + 0.5 * Math.sin(time * (0.16 + 0.05 * k) + k * 2.1)) * (1 - 0.7 * night) * 0.9;
    put(shaft(), x, -20 + rise * 0.03, 1 + 0.3 * hash(k), height / 350);
    ctx.restore();
    for (let i = 0; i < 3; i++) { const u = mod(time * 0.035 * (1 + hash(i + k)) + hash(k * 4 + i), 1); dot(ctx, x + 6 + 50 * (1 - u) * hash(i * 3 + k) + 8 * Math.sin(time * 0.6 + i), height * (0.94 - 0.9 * u), 1.2, 1.2, rgba('#ffffff', 0.8 * Math.sin(Math.PI * u))); }
  }
  for (let k = 0; k < 4; k++) {
    const x = mod(k * 310 + phase(map, `loose:mist${k}`, time, 4 + 3 * hash(k)) - cam.x * 0.1, width + 480) - 240;
    ctx.save();
    ctx.globalAlpha *= (0.7 + 0.3 * Math.sin(time * 0.2 + k * 2)) * (1 - 0.6 * night);
    put(mist(k % 2), x, 120 + 150 * hash(k * 1.9 + 2) + rise * 0.1);
    ctx.restore();
  }
  // ---- the mages up high ----
  {
    const go = cam.x * F[2];
    const y = 10 + rise * F[2];
    const each = (f) => { for (let k = Math.floor((go - 130) / MW); k * MW - go < width + 130; k++) f(k * MW - go, mod(k * 2 + 1, 3), k); };
    each((x, q) => put(high(q), x, y));
    dark(0.34);
    // the windows over the dark: somebody goes to bed, somebody gets up
    each((x, q, k) => windowsOf(q).forEach(([wx, wy, w], i) => {
      const on = ease((Math.sin(time * (0.11 + 0.05 * hash(k * 3 + i)) + i * 2.4 + k) + 0.7) * 3);
      if (on < 0.02 || x + wx < -30 || x + wx > width + 30) return;
      ctx.save();
      ctx.globalAlpha *= on;
      glow(ctx, x + wx, y + wy, w * 2.8, '#ffe0a0', 0.4 + 0.3 * night);
      put(litwindow(), x + wx, y + wy, (w * 0.64) / 8);
      ctx.restore();
    }));
  }
  // the broom, nobody on it, getting better at it. Nearly. (It goes off one side and comes back from there.)
  {
    const u = mod(time / 34 + 0.35, 1);
    const go = u < 0.5 ? 1 : -1;
    const q = u < 0.5 ? u * 2 : 2 - u * 2;
    const x = lerp(-70, width + 70, q);
    const bob = (d) => 22 * Math.sin((time - d) * 1.3) + 5 * Math.sin((time - d) * 3.1);
    const y = 84 + rise * 0.1 + bob(0) - 18 * Math.sin(q * Math.PI);
    const tilt = go * (0.2 * Math.cos(time * 1.3) + 0.06 * Math.sin(time * 5.2));
    for (let i = 1; i < 6; i++) dot(ctx, x - go * (34 + i * 9), y + (bob(i * 0.1) - bob(0)) + 2, 1.9 - i * 0.24, 1.9 - i * 0.24, rgba(i % 2 ? '#fff0b0' : '#ffffff', 0.9 - i * 0.13));
    // its scarf streams out behind
    const s = Array.from({ length: 9 }, (_, i) => [x - go * (9 + i * 5.6), y - 4 - i * 0.9 + (0.6 + i * 0.6) * Math.sin(time * 5 - i * 0.8)]);
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = ROSE[2]; ctx.lineWidth = 4; ctx.beginPath(); s.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke();
    ctx.strokeStyle = CREAM[0]; for (const i of [5, 7]) { ctx.beginPath(); ctx.moveTo(...s[i]); ctx.lineTo(...s[i + 1]); ctx.stroke(); }
    ctx.restore();
    put(lonebroom(), x, y, go, 1, tilt);
  }
  // ---- just behind the lane ----
  {
    const go = cam.x * F[3];
    const y = 250 + rise * F[3];
    for (let k = Math.floor((go - 70) / BW); k * BW - go < width + 70; k++) put(ferns(mod(k, 3)), k * BW - go, y);
    dark(0.4);
    for (let k = 0; k < 8; k++) { const u = mod(time * (0.05 + 0.04 * hash(k)) + hash(k * 3), 1); const x = mod(k * 131 - go + 14 * Math.sin(time * 0.5 + k), width + 40) - 20; const r = 1.4 + hash(k * 2); const a = Math.sin(Math.PI * u); glow(ctx, x, y - 4 - 90 * u, 7 * r, k % 3 ? '#e8fff0' : '#ffeab8', 0.6 * a); dot(ctx, x, y - 4 - 90 * u, r * 0.7, r * 0.7, rgba('#ffffff', 0.9 * a)); }
  }
}
