// Mossy Woods' far view (layout.js BACK), far to near: light coming down through leaves you never see the top of, trunks as wide
// as houses gone pale in the mist, nearer ones with beards of moss (one of them falling too), and the banks behind the path.
// Everything in it is slow.
import { phase } from '../phase.js';
import { dot } from '../livekit.js';
import { piece, poly, smooth, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, both, glow, walk } from './paint.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
const mod = (v, n) => ((v % n) + n) % n;
const O = { out: '#5c9c94', lw: 1.2 };

const sky = (w) => piece(`sm:sky:${w}:far`, [-4, -4, w + 4, 364], (P) => {
  P.detail(rect(-4, -4, w + 8, 368), lin(0, 0, 0, 360, [[0, '#f6f6bc'], [0.3, '#d6f0c0'], [0.62, '#a8dec8'], [1, '#86cabc']]));
  P.detail(ell(w * 0.62, 10, w * 0.5, 170), rad(w * 0.62, 10, w * 0.4, [[0, rgba('#fffde0', 0.9)], [1, rgba('#fffde0', 0)]]));
}, O);

// ---------- far trunks ----------
// each tile runs from well over the top of the screen to under the floor: (0, 0) its left end at the floor
const FW = 340;
const FAR = ['#c2e8cc', '#a0d6c2', '#84c4b6'];
const fartree = (k) => piece(`sm:fartree:${k}:far`, [-60, -560, FW + 60, 150], (P) => {
  const trunk = (x, w, c, lean = 0) => {
    const l = [[x - w * 0.8, 150], [x - w * 0.52, 20], [x - w * 0.42 + lean * 0.4, -160], [x - w * 0.4 + lean, -560]];
    const r = [[x + w * 0.4 + lean, -560], [x + w * 0.42 + lean * 0.4, -160], [x + w * 0.54, 20], [x + w * 0.84, 150]];
    const b = P.detail(poly([...cr(l, false, 6), ...cr(r, false, 6)]), lin(x - w / 2, 0, x + w / 2, 0, [[0, mixHex(c, '#f4fbd4', 0.4)], [0.4, c], [1, mixHex(c, '#62aca8', 0.45)]]));
    for (let i = 0; i < 4; i++) P.stroke(cr([[x - w * 0.3 + (i * w) / 5 + lean, -560], [x - w * 0.32 + (i * w) / 5 + lean * 0.4, -160], [x - w * 0.4 + (i * w) / 4, 140]], false, 6), rgba(i % 2 ? '#f0fadc' : '#6cb4ac', 0.3), 4, { clip: b });
    return b;
  };
  const T = [[[60, 70, 1, 8], [216, 108, 0, -6]], [[110, 120, 0, 10], [276, 54, 1, 0]], [[40, 52, 1, 0], [170, 84, 0, 12], [290, 60, 1, -8]]][k];
  for (const [x, w, c, l] of T) trunk(x, w, FAR[c], l);
  // a bough across, with its moss
  for (const [x, y, w, d] of [[[216, -190, 130, -1]], [[110, -110, 120, 1]], [[170, -230, 140, 1], [170, -80, 80, -1]]][k]) {
    const l = [[x, y + 14], [x + d * w * 0.5, y - 2], [x + d * w, y - 14]];
    P.detail(poly(ribbon(l, (u) => 26 * (1 - 0.96 * u), { n: 6 })), FAR[2]);
    for (let i = 1; i < 7; i++) { const q = x + d * w * (i / 7); const yy = y + 12 - 22 * (i / 7); const h = 14 + 26 * hash(k + i * 2.2); P.detail(poly(cr([[q - 9, yy - 8], [q + 9, yy - 8], [q + 4, yy + h * 0.5], [q, yy + h], [q - 4, yy + h * 0.5]], true, 4)), rgba('#9cd8a8', 0.9)); }
  }
}, O);

// ---------- nearer trunks ----------
const MW = 300;
const MID = ['#a4dcb4', '#6cbca4', '#4ea096', '#3c8688'];
const midtree = (k) => piece(`sm:midtree:${k}:mid`, [-70, -520, MW + 70, 190], (P) => {
  const bark = (x0, x1) => lin(x0, 0, x1, 0, [[0, MID[1]], [0.25, MID[0]], [0.6, MID[2]], [1, MID[3]]]);
  const moss = (pts, h, seed) => {
    const W = walk(pts, 6);
    const all = W.at(-1)[4];
    const lo = W.map(([x, y, , , d]) => [x, y + h * (0.4 + 0.6 * Math.abs(Math.sin(d * 0.06 + seed))) * Math.min(1, d / 26, (all - d) / 26)]);
    const b = P.detail(poly([...W.map(([x, y, nx, ny, d]) => { const q = 3 * Math.min(1, d / 20, (all - d) / 20); return [x + nx * q, y + ny * q]; }), ...cr(lo, false, 2).reverse()]), lin(0, -300, 0, 120, [[0, '#b8e48c'], [1, '#6cbc84']]));
    W.forEach(([x, y], i) => { if (i % 2) P.detail(ell(x, y + h * 0.3 * hash(seed + i), 5, 3), rgba(i % 4 === 1 ? '#e8f8ac' : '#54a47c', 0.45), { clip: b }); });
  };
  const tree = (x, w, seed) => {
    const l = cr([[x - w * 1.2, 190], [x - w * 0.62, 30], [x - w * 0.46, -120], [x - w * 0.42, -520]], false, 7);
    const r = cr([[x + w * 0.42, -520], [x + w * 0.46, -120], [x + w * 0.64, 30], [x + w * 1.24, 190]], false, 7);
    const b = P.add(poly([...l, ...r]), bark(x - w / 2, x + w / 2), true, { lw: 1.6, lc: '#357c80' });
    for (let i = 0; i < 5; i++) P.stroke(cr([[x - w * 0.34 + i * w * 0.17, -520], [x - w * 0.36 + i * w * 0.18 + 3 * hash(i + seed), -120], [x - w * 0.7 + i * w * 0.36, 180]], false, 7), rgba(i % 2 ? '#d8f4d0' : '#2e7078', 0.3), 3, { clip: b });
    P.detail(ell(x - w * 0.1, -70 - 60 * hash(seed), w * 0.12, w * 0.2), rgba('#24606c', 0.3), { clip: b });
    void 0;
    moss([[x - w * 1.1, 130], [x - w * 0.7, 60], [x - w * 0.54, 0], [x - w * 0.5, -60]].reverse(), 20, seed);
  };
  if (k === 0) { tree(92, 86, 1); P.add(poly(ribbon([[110, -170], [180, -200], [256, -196]], (u) => 28 * (1 - 0.92 * u), { n: 8 })), MID[2], true, { lw: 1.6, lc: '#357c80' }); moss([[120, -184], [180, -212], [258, -202]], 26, 4); }
  if (k === 1) {
    tree(210, 66, 2);
    // one that's on its way down as well, leaning on the next
    const b = P.add(poly(ribbon([[-40, 120], [90, -30], [236, -206], [420, -410]], (u) => 46 * (1 - 0.35 * u), { n: 8 })), lin(0, 100, 60, -100, [[0, MID[3]], [1, MID[1]]]), true, { lw: 1.6, lc: '#357c80' });
    for (const d of [-9, 2, 12]) P.stroke([[-40 + d, 120 + d], [90 + d, -30 + d], [236 + d, -206 + d], [420 + d, -410 + d]], rgba(d < 0 ? '#d8f4d0' : '#2e7078', 0.32), 3, { clip: b });
    moss([[-50, 100], [20, 24], [80, -44], [150, -128], [218, -210], [300, -302], [400, -412]], 24, 6);
  }
  if (k === 2) { tree(70, 50, 5); tree(230, 72, 7); P.add(poly(ribbon([[84, -110], [150, -128], [214, -112]], (u) => 20 - 6 * Math.sin(Math.PI * u), { n: 8 })), MID[2], true, { lw: 1.6, lc: '#357c80' }); moss([[82, -120], [150, -138], [216, -120]], 30, 8); }
}, O);
// the undersides of the crowns, way up: big soft heaps of leaves, only seen from the treetops
const canopy = (k) => piece(`sm:canopy:${k}:far`, [-40, -150, MW + 40, 90], (P) => {
  for (const [row, c, d] of [[0, '#58b098', 34], [1, '#78c49c', 16], [2, '#a4dca4', -6]]) {
    const pts = [[-80, -190], [-80, d]];
    for (let i = 0; i <= 8; i++) { const x = -60 + ((MW + 120) * i) / 8; const e = i === 0 || i === 8 || i === 1 || i === 7 ? 0.5 : hash(k * 7 + i * 2 + row); pts.push([x - 22, d + 6 + 20 * e], [x, d + 20 + 26 * e], [x + 22, d + 4 + 16 * e]); }
    pts.push([MW + 80, d], [MW + 80, -190]);
    P.add(poly(cr(pts, false, 5)), lin(0, d - 60, 0, d + 50, [[0, mixHex(c, '#e8f8c0', 0.2)], [1, c]]), true, { lw: 1.4, lc: '#3c8c84' });
    for (let i = 0; i < 46; i++) { const x = -30 + (MW + 60) * hash(k * 3 + i * 1.3 + row * 9); if (x < 18 || x > MW - 18) continue; const y = d - 46 + 56 * hash(i * 2.1 + row + k); const r = 5 + 4 * hash(i + row); P.detail(smooth([[x - r, y - r * 0.4], [x, y - r * 0.7], [x + r, y - r * 0.2], [x + r * 0.2, y + r * 1.5]], 4), i % 3 ? mixHex(c, '#eefcc4', 0.34) : mixHex(c, '#2c7c80', 0.2)); }
  }
}, O);
// where long beards hang from each: [x, y, length]
const BEARDS = [[[150, -180, 74], [186, -186, 110], [226, -184, 64]], [[40, 20, 46], [112, -60, 70], [170, -126, 92]], [[106, -110, 84], [142, -118, 120], [180, -112, 70]]];
const farbeard = (l) => piece(`sm:farbeard:${l}:mid`, [-12, -6, 12, l + 8], (P) => {
  for (let k = 0; k < 9; k++) {
    const u = (k * 5) % 9;
    const x = -8 + u * 2;
    const m = l * (1 - 0.045 * (u - 4) ** 2) * (0.74 + 0.26 * hash(k + l));
    const s = 2.6 * Math.sin(l + k);
    P.detail(poly(ribbon([[x, -4], [x * 0.9 + s, m * 0.4], [x * 0.4 - s * 0.5, m * 0.74], [x * 0.2, m]], (v) => 4.6 * (1 - 0.9 * v), { n: 6 })), ['#5cac80', '#8ccc8c', '#74bc86', '#b0e09c'][k % 4]);
  }
}, O);

// ---------- the banks behind the path ----------
const BW = 360;
const NEAR = ['#b4e07c', '#78c27c', '#4a9e7e', '#34807a'];
const bank = (k) => piece(`sm:bank:${k}:mid`, [-24, -110, BW + 24, 330], (P) => {
  const t = [[[-24, 0], [0, 0], [60, -26], [130, -40], [210, -22], [280, -30], [360, 0], [384, 0]], [[-24, 0], [0, 0], [70, -12], [150, -20], [240, -50], [320, -24], [360, 0], [384, 0]], [[-24, 0], [0, 0], [50, -36], [120, -30], [190, -12], [290, -18], [360, 0], [384, 0]]][k];
  const top = cr(t, false, 8);
  const b = P.add(poly([[-60, 0], ...top, [BW + 60, 0], [BW + 60, 400], [-60, 400]]), lin(0, -50, 0, 130, [[0, NEAR[0]], [0.24, NEAR[1]], [0.6, NEAR[2]], [1, NEAR[3]]]), true, { lw: 1.6, lc: '#2c7470' });
  // (the clumps at both ends are the same on every bank, so one runs into the next)
  const lumps = [...Array.from({ length: 58 }, (_, i) => [30 + (BW - 60) * hash(k * 9 + i), hash(k * 5 + i * 1.7), i]), ...[0, BW].flatMap((e) => Array.from({ length: 16 }, (_, i) => [e - 30 + 60 * hash(i * 3.3), hash(i * 5.7) ** 0.8, i * 3 + 1]))];
  for (const [x, u, i] of lumps) { const y = -34 + 130 * u; const s = 8 + 9 * hash(x > 29 && x < BW - 29 ? i + k * 3 : i); P.detail(ell(x, y + s * 0.4, s * 1.2, s * 0.8), rgba(NEAR[3], 0.2), { clip: b }); P.detail(ell(x, y, s * 1.15, s * 0.72), rgba(i % 3 ? NEAR[1] : NEAR[0], 0.5 * (1 - u * 0.6)), { clip: b }); P.detail(ell(x - s * 0.2, y - s * 0.24, s * 0.6, s * 0.3), rgba('#eefab8', 0.42 * (1 - u)), { clip: b }); }
  for (const [x, y] of walk(top, 4)) { const h = hash(x * 0.7 + k); if (h > 0.3) P.stroke([[x, y + 1], [x + (h - 0.6) * 4, y - 5 * h]], rgba('#dcf49c', 0.8), 1.3); }
  // an old stump, a stone with a hat of moss
  if (k !== 1) { const [x, y] = k ? [236, -14] : [300, -26]; const q = P.add(poly(cr([[x - 26, y + 12], [x - 20, y - 8], [x - 18, y - 34], [x + 18, y - 34], [x + 21, y - 8], [x + 27, y + 12]], false, 5)), lin(x - 20, 0, x + 20, 0, [[0, MID[0]], [1, MID[3]]]), true, { lw: 1.6, lc: '#2c7470' }); for (const d of [-10, 0, 10]) P.stroke([[x + d, y - 30], [x + d * 1.3, y + 8]], rgba('#2c7470', 0.4), 2, { clip: q }); P.detail(poly(cr([[x - 22, y - 32], [x - 10, y - 44], [x + 8, y - 43], [x + 22, y - 32], [x + 10, y - 20], [x - 2, y - 26], [x - 14, y - 18]], true, 5)), NEAR[0]); }
}, O);
const fernleaf = (k) => piece(`sm:fernleaf:${k}:mid`, [-40, -74, 40, 8], (P) => {
  const c = cr([[0, 4], [6 + k * 2, -30], [22 + k * 3, -54], [34, -56]], false, 9);
  const n = c.length - 1;
  for (let i = 3; i <= n; i++) {
    const u = i / n;
    const [dx, dy] = [c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]];
    const q = Math.hypot(dx, dy) || 1;
    const s = 17 * Math.sin(Math.PI * (0.2 + 0.8 * u)) + 1;
    for (const d of [-1, 1]) P.stroke([c[i], [c[i][0] + (-dy / q) * d * s + (dx / q) * s * 0.5, c[i][1] + (dx / q) * d * s + (dy / q) * s * 0.5]], d < 0 ? '#a4dc84' : '#58ac84', 3);
  }
  P.stroke(c, '#3c8c7c', 2);
}, O);

const slowleaf = (k) => piece(`sm:slowleaf:${k}:mid`, [-12, -8, 12, 8], (P) => {
  const C = [['#e8f49c', '#a8d468'], ['#ffd890', '#e8a458'], ['#c8eca0', '#78bc74']][k];
  const b = P.add(poly(cr([[-10, 0], [-3, -5], [5, -4], [10, 0], [4, 4.6], [-4, 4.6]], true, 5)), lin(0, -5, 0, 5, [[0, C[0]], [1, C[1]]]), true, { lw: 1.4, lc: '#3c7c74' });
  P.stroke([[-9, 0], [9, 0]], rgba('#3c7c74', 0.5), 1, { clip: b });
}, O);

export function drawFar(ctx, cam, width, height, time, map, L, wind = 0) {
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
  put(sky(Math.ceil(width)), 0, 0, 1, height / 360);
  const dark = (a) => {
    if (night < 0.01) return;
    ctx.fillStyle = `rgba(16,34,74,${a * night})`;
    ctx.fillRect(0, 0, width, height);
  };
  // bands of mist, going by slower than you'd walk
  const mist = (seed, y, h, a, c, speed) => {
    for (let k = 0; k < 4; k++) {
      const w = 320 + 120 * hash(seed + k);
      const x = mod(k * 270 + seed * 60 + phase(map, `slowmoss:mist${seed}`, time, speed * (1 + 2.4 * wind)) - cam.x * 0.08, width + w * 2) - w;
      glow(ctx, x, y + 12 * Math.sin(time * 0.12 + k * 2), w, c, a * (1 - 0.45 * night), h);
    }
  };
  dark(0.66);
  // ---- far trunks ----
  {
    const go = cam.x * F[1];
    for (let k = Math.floor((go - 60) / FW); k * FW - go < width + 60; k++) put(fartree(mod(k * 2 + 1, 3)), k * FW - go, 250 + rise * F[1]);
    dark(0.3);
  }
  mist(1, 190 + rise * 0.05, 60, 0.6, '#f4fbe4', 7);
  // the light, in beams: each comes and goes, and leans a little over the minutes
  for (let k = 0; k < 6; k++) {
    const b = 0.5 + 0.5 * Math.sin(time * 0.21 + k * 1.9);
    const x = mod(k * 128 + 26 * Math.sin(time * 0.07 + k) - cam.x * 0.09, width + 240) - 60;
    const w = 26 + 34 * hash(k * 2.7);
    const a = (0.1 + 0.3 * b) * (1 - 0.72 * night);
    const g = ctx.createLinearGradient(0, -10, 0, height * 0.96);
    const c = night > 0.5 ? '170,206,255' : '255,250,196';
    g.addColorStop(0, `rgba(${c},${a})`);
    g.addColorStop(0.6, `rgba(${c},${a * 0.5})`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, -10);
    ctx.lineTo(x + w, -10);
    ctx.lineTo(x + w * 1.9 - 120, height);
    ctx.lineTo(x - 120 - w * 0.5, height);
    ctx.fill();
  }
  // ---- nearer trunks ----
  {
    const go = cam.x * F[2];
    const y = 246 + rise * F[2];
    for (let k = Math.floor((go - 70) / MW); k * MW - go < width + 70; k++) {
      const q = mod(k * 4 + 2, 3);
      const x = k * MW - go;
      put(midtree(q), x, y);
      BEARDS[q].forEach(([bx, by, l], i) => {
        const p = phase(map, `slowmoss:far${i}`, time, 0.5 + 1.6 * wind);
        put(farbeard(l), x + bx, y + by, 1, 1, 0.05 * Math.sin(p + k * 1.7 + i) + 0.16 * wind);
        // a bead of water off the end of it, every so often
        const u = mod(time * 0.13 + hash(k * 3 + i), 1);
        if (u > 0.6) { const v = (u - 0.6) / 0.4; const yy = y + by + l + 4 + (v > 0.4 ? 150 * ((v - 0.4) / 0.6) ** 2 : 0); dot(ctx, x + bx - 4 * wind, yy, 1.5, 2.2, rgba('#f0fff4', 0.9 * (1 - v * 0.6))); }
      });
    }
    // (the roof of leaves comes down into view as you climb)
    const up = -118 + rise * 0.24;
    if (up > -90) for (let k = Math.floor((go - 50) / MW); k * MW - go < width + 50; k++) put(canopy(mod(k, 3)), k * MW - go, up + 3 * Math.sin(time * 0.3 + k), 1, 1);
    dark(0.24);
  }
  mist(2, 262 + rise * 0.13, 46, 0.5, '#e4f8e4', 11);
  // big leaves coming down, in no hurry at all
  for (let k = 0; k < 9; k++) {
    const s = 0.018 + 0.012 * hash(k);
    const u = mod(time * s + hash(k * 3.1), 1);
    const x = mod(k * 97 + 46 * Math.sin(u * 13 + k) + phase(map, 'slowmoss:leaf', time, 44 * wind) - cam.x * 0.2, width + 60) - 30;
    const a = Math.sin(u * 13 + k + 1.2) * 0.7;
    put(slowleaf(k % 3), x, lerp(-20, height + 20, u), 0.8 + 0.3 * hash(k), (0.8 + 0.3 * hash(k)) * (0.5 + 0.5 * Math.abs(Math.cos(u * 13 + k))), a);
  }
  // ---- the banks ----
  {
    const go = cam.x * F[3];
    const y = 274 + rise * F[3];
    if (y - 110 > height) return;
    for (let k = Math.floor((go - 30) / BW); k * BW - go < width + 30; k++) {
      const x = k * BW - go;
      for (const [fx, fy, d, q] of [[84, -26, 1, 0], [84, -26, -1, 1], [190, -20, 1, 1], [190, -20, -1, 0], [40, -14, -1, 1]]) put(fernleaf(q), x + fx, y + fy, d * (0.8 + 0.3 * hash(k + fx)), 0.8 + 0.3 * hash(k + fx), 0.05 * Math.sin(time * 0.7 + fx + k * 2 + d) + 0.14 * wind);
      put(bank(mod(k, 3)), x, y);
    }
    dark(0.18);
  }
  if (night > 0.02) {
    for (let k = 0; k < 16; k++) {
      const x = mod(k * 71 + 30 * Math.sin(time * 0.2 + k * 2) - cam.x * 0.2, width + 40) - 20;
      const y = 60 + 210 * hash(k * 1.7) + 16 * Math.sin(time * 0.33 + k) + rise * 0.06;
      const b = clamp(Math.sin(time * (0.7 + 0.4 * hash(k)) + k * 3), 0, 1);
      glow(ctx, x, y, 11, '#dcff8a', 0.7 * b * night);
      dot(ctx, x, y, 1.3, 1.3, rgba('#fbffd8', b * night));
    }
  }
}
export const farPieces = () => [...[0, 1, 2].flatMap((k) => [fartree(k), midtree(k), canopy(k), bank(k), slowleaf(k)]), ...BEARDS.flat().map((b) => farbeard(b[2])), fernleaf(0), fernleaf(1)];
