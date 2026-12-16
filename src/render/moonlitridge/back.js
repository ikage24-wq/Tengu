// Behind Moonlit Ridge: the sky the night the stars stopped, and everything between here and there (layout.js BACK).
//   drawFar      all four layers, back to front
//   puffPiece    a soft wisp, for steam, mist and cloud
//   MOON         where the moon hangs on the screen, as a share of it
// Far things are soft and have no outlines, and are paler the farther off they are.
import { C, piece, drawPiece, poly, cr, lin, rad, rgba, mixHex, box, ell, hash, flat } from './paint.js';
import { BACK } from './layout.js';
import { star } from '../livekit.js';
import { phase } from '../phase.js';
import { starPath } from './stalls.js';

const big = (key, b, build) => flat(piece(`mr:b:${key}`, b, build, { lw: 0 }));
const put = (ctx, pc, x, y, s = 1, a = 1, sy = s) => {
  if (a < 0.01) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  ctx.scale(s, sy);
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
};
const mod = (a, b) => ((a % b) + b) % b;
export const MOON = { x: 0.77, y: 0.2 };
export const moonAt = (width, height, cam, H) => [width * MOON.x, height * MOON.y + (H - height - cam.y) * 0.02];
export const GAPSTAR = [-196, -14]; // from the moon: where one is missing

// ---------- the sky ----------
const moonPiece = () => big('moon', [-120, -120, 120, 120], (P) => {
  P.detail(ell(0, 0, 118), rad(0, 0, 118, [[0, 'rgba(206,216,255,0.5)'], [0.3, 'rgba(196,208,255,0.3)'], [0.6, 'rgba(180,194,255,0.1)'], [1, 'rgba(170,186,255,0)']]));
  const m = P.detail(ell(0, 0, 32), rad(-9, -10, 50, [[0, '#ffffff'], [0.5, '#f1f2ff'], [1, '#c6cdf0']]));
  // its seas; seen from the ridge they have always looked like a paw
  for (const [x, y, a, b, t] of [[3, 8, 9.6, 7.4, 0.1], [-11.6, -3, 3.7, 4.6, -0.5], [-4, -11.4, 3.9, 5, -0.15], [6.6, -11.8, 3.9, 5, 0.2], [15, -4.4, 3.6, 4.5, 0.5]]) {
    P.detail(ell(x, y, a, b, t), rgba('#b4bde6', 0.75), { clip: m, blur: 0.7 });
    P.detail(ell(x + 0.8, y + b * 0.3, a * 0.8, b * 0.7, t), rgba('#d2d8f6', 0.7), { clip: m, blur: 0.8 });
  }
});
const nebula = () => big('milk', [-260, -90, 260, 90], (P) => {
  for (let k = 0; k < 19; k++) {
    const u = k / 18;
    const [x, y, r] = [-190 + u * 380, 20 * Math.sin(u * 5) - 8 + u * 12, 46 + 22 * hash(k, 3)];
    P.detail(ell(x, y, r), rad(x, y, r, [[0, rgba(k % 3 ? '#8a94e0' : '#c39ae0', 0.2)], [0.5, rgba('#8a94e0', 0.09)], [1, 'rgba(140,140,230,0)']]));
  }
});
// the stars: [angle round the moon, how far, size, its own beat]
const STARS = Array.from({ length: 130 }, (_, k) => [hash(k, 1) * 6.283, 70 + hash(k, 2) ** 0.7 * 560, 0.5 + hash(k, 3) ** 3 * 1.5, hash(k, 4) * 6.283]);

// ---------- the far range ----------
const RW = 800;
// One mountain, its point at (x, -h): snow from top to toe, its east side turned from the moon, dark rock showing through
// in long wedges that run up the gullies. 
function mountain(P, x, h, w, seed, [lit, shade, rock], base) {
  const edge = (s) => Array.from({ length: 8 }, (_, k) => {
    const t = (k + 1) / 8;
    const j = hash(k + s * 3, seed) - 0.5;
    return [x + s * w * (t ** 0.92 + j * 0.07), -h * (1 - t) ** (1.12 + 0.3 * hash(s + 4, seed)) + j * h * 0.07 * (1 - t)];
  });
  const [l, r] = [edge(-1), edge(1)];
  const me = P.detail(poly([[x, -h], ...r, [x + w * 2.1, base], [x - w * 2.1, base], ...l.slice().reverse()]), lin(x - w, 0, x + w * 0.4, 0, [[0, shade], [0.5, lit], [1, lit]]));
  // the spine wanders down from the point; everything east of it is in shade
  const spine = Array.from({ length: 7 }, (_, k) => { const t = k / 6; return [x + w * 0.3 * t * (hash(seed, 2) - 0.2) + (k % 2 ? 1 : -1) * w * 0.05 * (1 - t * 0.3) * (k ? 1 : 0), -h + h * 1.05 * t]; });
  P.detail(poly([...spine, [x + w * 0.4, base], [x + w * 2.1, base], ...r.slice().reverse()]), shade, { clip: me });
  // spurs: on the lit side small shaded folds, on the shaded side lighter ones
  for (let k = 0; k < 5; k++) {
    const t = 0.2 + k * 0.15;
    const s = k % 2 ? 1 : -1;
    const a = spine[Math.min(5, 1 + k)];
    const q = [a, [a[0] + s * w * (0.13 + 0.1 * t), a[1] + h * 0.2], [a[0] + s * w * (0.2 + 0.2 * t), a[1] + h * 0.46], [a[0] + s * w * 0.09, a[1] + h * 0.26]];
    P.detail(poly(q), s < 0 ? rgba(shade, 0.8) : rgba(lit, 0.4), { clip: me });
  }
  // bare rock coming up from below between the snow
  for (let k = 0; k < 9; k++) {
    const u = -0.86 + (k / 8) * 1.72 + (hash(k, seed + 5) - 0.5) * 0.12;
    const t = h * (0.24 + 0.3 * hash(k, seed + 6)) * (1 - Math.abs(u) * 0.75);
    const X = x + u * w;
    const wd = w * (0.05 + 0.05 * hash(k, seed + 7));
    const d = -u * w * 0.2;
    const e = h * (0.04 + 0.16 * hash(k, seed + 9)); // (each runs out again lower down: they're gullies, not pillars)
    P.detail(poly([[X + d, -t], [X + d * 0.6 + wd * 0.5, -t * 0.62], [X + d * 0.5 + wd * 0.3, -t * 0.42], [X + wd * 1.5 - d * 0.2, e * 0.2], [X + wd * 0.5 - d * 0.6, e], [X - wd * 0.5 - d * 0.3, e * 0.1], [X + d * 0.4 - wd * 0.8, -t * 0.4], [X + d * 0.7 - wd * 0.2, -t * 0.66]]), rgba(rock, 0.55), { clip: me });
  }
}
const rangePiece = () => big('range', [-30, -190, RW + 30, 150], (P) => {
  const base = 148;
  for (const [x, h, w] of [[10, 92, 120], [180, 112, 150], [330, 78, 130], [560, 104, 150], [735, 90, 130], [830, 110, 130]]) mountain(P, x, h, w, x + 1, ['#a6b0e6', '#8d97d8', '#828bce'], base);
  P.detail(box(-30, -80, RW + 30, base), lin(0, -80, 0, 70, [[0, 'rgba(150,146,214,0)'], [1, 'rgba(158,148,214,0.8)']]));
  for (const [x, h, w] of [[-30, 62, 110], [92, 96, 118], [246, 58, 120], [430, 128, 168], [640, 66, 124], [745, 102, 112], [840, 60, 90]]) mountain(P, x, h, w, x + 40, ['#c3cbf4', '#7d89d2', '#6370bc'], base);
  // the air thickens toward their feet
  P.detail(box(-30, -60, RW + 30, base), lin(0, -60, 0, 60, [[0, 'rgba(168,152,216,0)'], [1, 'rgba(168,152,216,0.85)']]));
});
// Ember Crag at the west end: one blunt dark top with its forges lit; and the glow over it
const cragPiece = () => big('crag', [-130, -152, 130, 150], (P) => {
  P.detail(ell(0, -50, 100), rad(0, -50, 100, [[0, 'rgba(255,150,96,0.55)'], [0.5, 'rgba(255,130,110,0.22)'], [1, 'rgba(255,130,120,0)']]));
  const me = P.detail(poly([[-124, 150], [-96, 60], [-70, 0], [-50, -18], [-44, -46], [-22, -56], [-14, -76], [12, -80], [20, -54], [40, -44], [52, -12], [80, 6], [100, 60], [124, 150]]), lin(0, -80, 0, 64, [[0, '#7a5a9c'], [0.7, '#8a7cc0'], [1, '#a898d8']]));
  P.detail(poly([[12, -80], [20, -54], [40, -44], [52, -12], [80, 6], [100, 60], [60, 60], [6, -20], [10, -50]]), lin(0, -60, 0, 56, [[0, rgba('#4c488c', 0.4)], [1, rgba('#4c488c', 0)]]), { clip: me });
  for (const [x, h] of [[-32, 22], [-4, 26], [26, 20]]) P.detail(box(x - 4, -62 - h, x + 4, -40, 1), '#6a5294');
  for (const [x, y] of [[-36, -28], [-18, -40], [2, -34], [-8, -14], [22, -30], [30, -8], [-28, -4]]) P.detail(box(x - 1.7, y - 2.4, x + 1.7, y + 2.4, 1), '#ffc274');
});
// the Observatory at the east end, on its own hill
const domePiece = () => big('dome', [-150, -130, 150, 170], (P) => {
  P.detail(poly(cr([[-146, 170], [-98, 66], [-54, 4], [-26, -18], [26, -20], [56, 2], [100, 66], [146, 170]], false, 6)), lin(0, -20, 0, 84, [[0, '#7c86cc'], [0.6, '#908fd2'], [1, '#a898d8']]));
  P.detail(box(-20, -44, 20, -14, 1), lin(-20, 0, 20, 0, [[0, '#d8dcfa'], [1, '#8d96d6']]));
  const d = P.detail(poly([...cr([[-22, -43], [-21, -56], [-12, -68], [0, -72], [12, -68], [21, -56], [22, -43]], false, 6)]), lin(-22, 0, 22, 0, [[0, '#eef0ff'], [0.5, '#b9c1ee'], [1, '#7f8ad0']]));
  P.detail(poly([[-3, -74], [5, -74], [8, -43], [-4, -43]]), '#ffe6a0', { clip: d });
  for (const x of [-12, 12]) P.detail(box(x - 2, -34, x + 2, -26, 1), '#ffd890');
});
// its light: one long soft wedge that turns
const beamPiece = () => big('beam', [0, -34, 300, 34], (P) => {
  P.detail(poly([[0, -1.6], [300, -30], [300, 30], [0, 1.6]]), lin(0, 0, 300, 0, [[0, 'rgba(255,238,180,0.5)'], [0.4, 'rgba(255,238,190,0.16)'], [1, 'rgba(255,240,200,0)']]), { blur: 2 });
});

// ---------- the long hill, and the small lanterns coming over it ----------
const HW = 1080;
const hillY = (x) => 34 * Math.sin(x * 0.0062 + 0.4) + 13 * Math.sin(x * 0.017 + 2);
const hillPiece = () => big('hill', [-10, -70, HW + 10, 190], (P) => {
  const top = Array.from({ length: 56 }, (_, k) => [-10 + k * 20, hillY(-10 + k * 20)]);
  const me = P.detail(poly([...top, [HW + 10, 190], [-10, 190]]), lin(0, -44, 0, 150, [[0, '#7079c4'], [0.4, '#5a65b4'], [1, '#7a78c2']]));
  P.detail(poly([...top, ...top.slice().reverse().map(([x, y]) => [x, y + 3])]), rgba('#c4ccf6', 0.75), { clip: me, blur: 0.6 });
  // long soft drifts of snow on it, and small far woods in the hollows
  for (let k = 0; k < 9; k++) {
    const x = 30 + k * 122 + hash(k, 6) * 40;
    const y = hillY(x) + 26 + hash(k, 7) * 40;
    P.detail(poly(cr([[x - 60, y], [x - 14, y - 6], [x + 44, y - 3], [x + 74, y + 5], [x + 10, y + 9], [x - 40, y + 7]], true, 6)), rgba('#aeb8ee', 0.34), { clip: me, blur: 2 });
  }
  for (let k = 0; k < 15; k++) {
    const x = 20 + k * 74 + hash(k, 16) * 30;
    for (let i = 0; i < 4; i++) {
      const X = x + i * 8 - 12;
      const h = 13 + hash(k, i + 20) * 11;
      const y = hillY(X) + 5 + hash(k, i) * 4;
      P.detail(poly(cr([[X - h * 0.3, y], [X - h * 0.12, y - h * 0.55], [X, y - h], [X + h * 0.12, y - h * 0.55], [X + h * 0.3, y]], true, 3)), mixHex('#4a569f', '#5f6ab4', hash(k, i + 5)));
    }
  }
  P.detail(box(-10, 40, HW + 10, 190), lin(0, 40, 0, 180, [[0, 'rgba(150,146,214,0)'], [1, 'rgba(150,146,214,0.6)']]));
});

// ---------- the near slope ----------
const SW = 720;
const slopeY = (x, v) => 22 * Math.sin((x / SW) * 6.283 + v * 2.4) + 9 * Math.sin((x / SW) * 12.566 + 1);
const tree = (P, x, y, h, c) => {
  const w = h * 0.27;
  for (let k = 0; k < 5; k++) {
    const [t, b] = [y - h * (1 - k * 0.17), y - h * (0.66 - k * 0.155)];
    const q = w * (0.34 + k * 0.17);
    const me = P.detail(poly(cr([[x, t], [x + q * 0.42, (t + b) / 2 + 2], [x + q, b], [x + q * 0.4, b + h * 0.028], [x, b - 1], [x - q * 0.4, b + h * 0.028], [x - q, b], [x - q * 0.42, (t + b) / 2 + 2]], true, 4)), lin(x - q, 0, x + q, 0, [[0, c[0]], [0.5, c[1]], [1, c[2]]]));
    P.detail(poly(cr([[x, t - 1], [x - q * 0.36, (t + b) / 2], [x - q * 0.92, b - 1], [x - q * 0.5, b - h * 0.02], [x - q * 0.1, (t + b) / 2 + 2]], true, 4)), rgba('#c9d4fa', 0.5), { clip: me });
  }
};
const slopePiece = (v) => big(`slope:${v}`, [-40, -190, SW + 40, 260], (P) => {
  const top = Array.from({ length: 37 }, (_, k) => [k * 20, slopeY(k * 20, 0)]);
  // the wood along its crest, the farther trees paler; bare stretches between, so there's something to see past
  for (const [row, c, n, s] of [[0, ['#6672b8', '#5562aa', '#4c589e'], 9, 0.72], [1, ['#5b6ab0', '#42509a', '#37448a'], 7, 1]]) for (let k = 0; k < n; k++) {
    const u = hash(k + row * 20, v + 30);
    const x = ((k + 0.2 + u * 0.6) / n) * SW;
    const clear = Math.sin((x / SW) * 6.283 * 1 + v * 3 + 0.8);
    if (clear > 0.45) continue;
    tree(P, x, slopeY(x, 0) + 10 + row * 8, (74 + hash(k, row + v + 31) * 70) * s, c);
  }
  const me = P.detail(poly([...top, [SW + 0.6, 260], [0, 260]]), lin(0, -30, 0, 200, [[0, '#4c5aa6'], [0.4, '#3d4b96'], [1, '#33408a']]));
  P.detail(poly([...top, ...top.slice().reverse().map(([x, y]) => [x, y + 4 + 3 * Math.sin((x / SW) * 37.7)])]), rgba('#a9b6ee', 0.7), { clip: me });
});

// a soft wisp
export const puffPiece = (k) => big(`puff:${k}`, [-70, -36, 70, 36], (P) => {
  for (const [x0, y, a] of [[-40, 8, 22], [-26, 1, 30], [-10, -3, 33], [8, -2, 34], [24, 2, 30], [40, 7, 22], [0, 7, 28]]) {
    const x = x0 + (hash(k, x0) - 0.5) * 12;
    P.detail(ell(x, y, a), rad(x, y, a, [[0, 'rgba(255,255,255,0.26)'], [0.3, 'rgba(255,255,255,0.2)'], [0.6, 'rgba(255,255,255,0.09)'], [1, 'rgba(255,255,255,0)']]));
  }
});

let SKY = null;
// `event`: seconds since the dinner bell reached the top (99: never); `home`: the star has gone back up (0..1)
export function drawFar(ctx, t, cam, width, height, time, map, L, { event = 99, home = 0 } = {}) {
  const down = L.H - height - cam.y; // how far up the rock the screen is
  ctx.save();
  if (SKY?.h !== height) {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    [[0, '#152152'], [0.3, '#243679'], [0.58, '#46559f'], [0.8, '#8278bc'], [1, '#b88cba']].forEach(([u, c]) => g.addColorStop(u, c));
    SKY = { h: height, g };
  }
  ctx.fillStyle = SKY.g;
  ctx.fillRect(0, 0, width, height);
  const [mx, my] = moonAt(width, height, cam, L.H);
  put(ctx, nebula(), width * 0.36, height * 0.26, 1.15);
  // they swing on round the moon at the bell, get a little way, and slip back to where they stopped
  const s = event > 0 && event < 8 ? event : 0;
  const turn = s ? 0.5 * Math.sin(Math.min(1, s / 2.4) * 1.5708) ** 2 * (s < 3.4 ? 1 : Math.cos(Math.min(1, (s - 3.4) / 4) * 1.5708) ** 2) : 0;
  const lit = s ? Math.min(1, s * 2) * Math.min(1, (8 - s) / 2) : 0;
  for (const [a, r, z, b] of STARS) {
    const [x, y] = [mx + Math.cos(a + turn) * r, my + Math.sin(a + turn) * r * 0.82];
    if (x < -4 || x > width + 4 || y < -4 || y > height * 0.72) continue;
    const w = 0.62 + 0.38 * Math.sin(time * 1.3 + b) * Math.sin(time * 0.47 + b * 2);
    ctx.globalAlpha = Math.min(1, (0.34 + 0.6 * w) * (1 - (y / height) * 0.9) + lit * 0.4);
    ctx.fillStyle = z > 1.2 ? '#fff3cf' : '#e6ebff';
    ctx.beginPath();
    ctx.arc(x, y, z * (1 + lit * 0.5), 0, 6.283);
    ctx.fill();
    if (z > 1.35) star(ctx, x, y, z * (2.6 + 1.8 * w + lit * 2), 0.6);
  }
  ctx.globalAlpha = 1;
  put(ctx, moonPiece(), mx, my);
  // the gap where one is missing: a faint ring of dust; once it's back, it sits there looking pleased with itself
  const [gx, gy] = [mx + GAPSTAR[0], my + GAPSTAR[1]];
  if (home < 0.5) {
    ctx.strokeStyle = 'rgba(226,232,255,0.5)';
    ctx.lineWidth = 1;
    ctx.setLineDash([1.5, 3.4]);
    ctx.stroke(starPath(gx, gy, 9, 0.1));
    ctx.setLineDash([]);
  } else {
    // (every so often it preens: a tilt one way, a tilt back, and a bright glint off one point)
    const w = mod(time, 7);
    const p = w < 1.6 ? Math.sin((w / 1.6) * 6.283) * 0.3 * Math.sin((w / 1.6) * Math.PI) : 0;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(p);
    put(ctx, newStar(), 0, 0, 1 + 0.06 * Math.sin(time * 1.7));
    ctx.restore();
    const g = w > 1.5 && w < 2.3 ? Math.sin(((w - 1.5) / 0.8) * Math.PI) : 0;
    if (g > 0.02) star(ctx, gx + 7, gy - 6, 7 * g, 0.9 * g);
  }
  shooting(ctx, width, height, time, s);

  // ---------- land ----------
  const [, range, hill, slope] = BACK;
  let y = height * 0.54 + down * 0.05;
  const rx = -cam.x * range.f;
  put(ctx, rangePiece(), rx, y);
  put(ctx, cragPiece(), 64 + rx, y - 8, 0.9, 0.92 + 0.08 * Math.sin(time * 0.9));
  const dx = 640 + (L.WIDTH - width) * range.f - 58 + rx;
  put(ctx, domePiece(), dx, y - 66);
  const a = phase(map, 'beam', time, 0.32);
  const reach = Math.cos(a);
  ctx.save();
  ctx.translate(dx, y - 66 - 58);
  ctx.rotate(reach > 0 ? -0.5 - 0.1 * Math.sin(a) : Math.PI + 0.5 + 0.1 * Math.sin(a));
  ctx.scale(Math.max(0.05, Math.abs(reach)), 1);
  ctx.globalAlpha = 0.25 + 0.75 * Math.abs(reach);
  drawPiece(ctx, beamPiece(), 'fill');
  ctx.restore();
  y = height * 0.63 + down * 0.09;
  const hx = -cam.x * hill.f;
  put(ctx, hillPiece(), hx, y);
  walkers(ctx, map, hx, y, width, time);
  y = height * 0.72 + down * 0.15; // (less up and down than along, or the wood would drop out of sight half way up)
  ctx.fillStyle = '#33408a';
  if (y + 250 < height) ctx.fillRect(0, y + 250, width, height);
  const sx = -cam.x * slope.f;
  for (let k = Math.floor(-sx / SW) - 1; k * SW + sx < width + 60; k++) if ((k + 1) * SW + sx > -60) put(ctx, slopePiece(mod(k, 3)), k * SW + sx, y);
  for (let k = 0; k < 4; k++) {
    const u = mod(time * 0.011 + k * 0.27, 1);
    put(ctx, puffPiece(k % 3), u * (width + 420) - 210, y + 26 + 12 * Math.sin(k * 2 + time * 0.1), 2.5, 0.34 * Math.sin(u * Math.PI), 0.9);
  }
  ctx.restore();
  void t;
}
const newStar = () => big('newstar', [-40, -40, 40, 40], (P) => {
  P.detail(ell(0, 0, 38), rad(0, 0, 38, [[0, 'rgba(255,236,168,0.75)'], [0.35, 'rgba(255,220,140,0.25)'], [1, 'rgba(255,220,140,0)']]));
  P.detail(starPath(0, 0, 11, 0.1), rad(0, 0, 12, [[0, '#fffdf0'], [1, '#ffd876']]));
});
// the line of lanterns coming over the hill: some way apart, bobbing as they're carried
function walkers(ctx, map, hx, y, width, time) {
  const N = 13;
  for (let k = 0; k < N; k++) {
    const x = mod(time * 7.5 + k * (HW / N) + hash(k, 50) * 34, HW);
    const X = x + hx;
    if (X < -12 || X > width + 12) continue;
    const Y = y + hillY(x) - 6 - Math.abs(Math.sin(time * 3.4 + k * 1.9)) * 1.4;
    const a = Math.min(1, x / 60, (HW - x) / 60);
    put(ctx, walkLight(), X, Y, 1, a);
  }
  void map;
}
const walkLight = () => big('walk', [-14, -14, 14, 14], (P) => {
  P.detail(ell(0, 0, 13), rad(0, 0, 13, [[0, 'rgba(255,206,120,0.7)'], [0.4, 'rgba(255,190,110,0.22)'], [1, 'rgba(255,190,110,0)']]));
  P.detail(ell(0, 0, 2, 2.4), '#fff0c0');
});
const streak = () => big('streak', [-92, -5, 8, 5], (P) => {
  P.detail(poly(cr([[-90, 0], [-40, -1.2], [0, -2.6], [4, 0], [0, 2.6], [-40, 1.2]], true, 4)), lin(-90, 0, 4, 0, [[0, 'rgba(255,246,210,0)'], [0.7, 'rgba(255,240,190,0.6)'], [1, '#ffffff']]));
});
// at the bell they fall in a handful; the rest of the time, one every so often
function shooting(ctx, width, height, time, s) {
  const one = (u, k) => {
    if (u <= 0 || u >= 1) return;
    const x = width * (0.06 + 0.17 * k) + u * 250;
    ctx.save();
    ctx.globalAlpha = Math.min(1, u * 6) * (1 - u);
    ctx.translate(x, height * (0.05 + 0.07 * ((k * 3) % 4)) + u * 96 + u * u * 24);
    ctx.rotate(0.4 + u * 0.16);
    drawPiece(ctx, streak(), 'fill');
    ctx.restore();
  };
  if (s) for (let k = 0; k < 6; k++) one((s - 0.2 - k * 0.42) / 1.1, k);
  else one((mod(time, 17) - 9) / 1.1, Math.floor(time / 17) % 5);
}
void C;
