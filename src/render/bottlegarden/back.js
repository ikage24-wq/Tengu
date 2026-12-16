// The Sky Garden's far view (index.js drawBottleBack; layout.js BACK lists its layers): a very high sky, great towers of
// cloud a long way off with Frozen Peak's tip between two of them, more of the garden on islands out there, hiding behind
// cloud of its own, and near at hand the tops of the bank the bottle came down in.
import { clamp, smoothU } from '../bossart/kit.js';
import { cloudTower, softTree } from '../farkit.js';
import { BACK } from './layout.js';
import { blown } from './cover.js';
import { pc, poly, ell, lin, rad, rgba, mixHex, cr, rnd, cloudHeap, both, TAU, BLOOMS } from './paint.js';

const [, TOWER_F, ISLE_F, BANK_F] = BACK.map((b) => b.f);
const pmod = (a, b) => ((a % b) + b) % b;
const ramp = (a, b, v) => smoothU(clamp((v - a) / (b - a), 0, 1));
// [how far up (0 the cloud floor, 1 the terrace), the sky's top, middle and foot]
const SKIES = [
  [0, '#68b4f2', '#a9dcfb', '#fff1e2'],
  [0.45, '#5aa6f2', '#a3d6fb', '#ffeee2'],
  [0.75, '#4f90ea', '#a2c4f8', '#ffe2d4'],
  [1, '#4d56ba', '#948fdc', '#ffcfc4'],
];
const NIGHT = ['#1b2258', '#3a3f86', '#7a74b4'];
const skyAt = (c, k) => {
  for (let i = 1; i < SKIES.length; i++) {
    const [u1, ...b] = SKIES[i];
    const [u0, ...a] = SKIES[i - 1];
    if (c <= u1) return mixHex(a[k], b[k], (c - u0) / (u1 - u0));
  }
  return SKIES.at(-1)[k + 1];
};
const STARS = Array.from({ length: 74 }, (_, i) => ({ x: rnd(i * 3.1), y: rnd(i * 7.3) ** 1.3, s: 0.6 + 1.2 * rnd(i * 1.9) ** 3, per: 2.6 + 3 * rnd(i * 5.1), off: 7 * rnd(i) }));

// ---------- the towers ----------
// [how wide, how tall, its towers], where along the far sky, how high its foot is, how big
const HEAPS = [
  [150, 210, [-0.15, 1, 0.3], [0.34, 0.66, 0.24], [-0.62, 0.42, 0.22]],
  [190, 150, [0.3, 1, 0.32], [-0.36, 0.7, 0.3], [0.78, 0.4, 0.16]],
  [130, 250, [0.1, 1, 0.26], [-0.4, 0.56, 0.24], [0.55, 0.5, 0.22]],
  [220, 110, [-0.4, 1, 0.3], [0.2, 0.7, 0.3], [0.7, 0.84, 0.2]],
];
const TOWERS = [[0, 60, 0, 1], [3, 250, 12, 1], [2, 452, -4, 1], [1, 668, 8, 1.05], [0, 860, 14, 0.9]];
// (its puffs stand out past its foot by as much as it's tall, not as it's wide)
const wideOf = (v) => HEAPS[v][0] + HEAPS[v][1] * 0.25 + 6;
const towerPiece = (v) => pc(`far:tower${v}`, [-wideOf(v), -HEAPS[v][1] * 1.22, wideOf(v), 10], (P) => {
  cloudTower(P, HEAPS[v], v + 5, { tones: ['#fffaf6', '#ffeef0', '#dfdcf8', '#b9c6f0'], shade: '132,140,212', light: '255,250,248', thin: 0, dark: 0.15, lit: 0.6 });
  // (solid nearly to its foot, then gone into the haze: a see-through cloud shows the rim of the one behind it as a hard arc)
  const w = wideOf(v) + 4;
  P.detail(poly([[-w, -80], [w, -80], [w, 12], [-w, 12]]), lin(0, -80, 0, -20, [[0, 'rgba(236,238,253,0)'], [1, 'rgba(236,238,253,0.85)']]), { comp: 'source-atop' });
  P.detail(poly([[-w, -38], [w, -38], [w, 60], [-w, 60]]), lin(0, -38, 0, -2, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,1)']]), { comp: 'destination-out' });
}, { lw: 0 });
const peakPiece = () => pc('far:peak', [-136, -96, 136, 110], (P) => {
  const m = poly(cr([[-56, 6], [-34, -26], [-20, -44], [-9, -74], [0, -88], [7, -78], [13, -58], [26, -40], [38, -20], [56, 6], [92, 56], [132, 108], [-132, 108], [-92, 56]], false, 4));
  P.detail(m, lin(0, -88, 0, 108, [[0, '#ffffff'], [0.2, '#d3e6fb'], [0.5, '#a9c4ee'], [1, '#c6d5f4']]));
  P.detail(poly([[0, -88], [7, -78], [13, -58], [26, -40], [38, -20], [56, 6], [92, 56], [132, 108], [26, 108], [10, 6], [2, -30], [6, -54]]), 'rgba(110,142,208,0.34)', { clip: m });
  // (gone before the clouds in front of it thin)
  P.detail(poly([[-190, 36], [190, 36], [190, 170], [-190, 170]]), lin(0, 36, 0, 60, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]), { comp: 'destination-out' });
}, { lw: 0 });

// ---------- the far garden ----------
// [x, how high its turf (over the cloud floor, far layer), half its width, what's on it]
const ISLES = [[96, 112, 58, 0], [372, 196, 34, 1], [640, 84, 66, 2], [236, 318, 44, 3], [748, 300, 52, 4]];
const FT = ['#cfe9d6', '#abd6c6', '#8fbfc4'];
const FTREE = ['#d3ecd4', '#a9d3c6', '#8cbcc6'];
const cap = (P, x, y, r) => {
  for (const [a, b, q] of [[-0.5, 0.1, 0.42], [0.05, -0.14, 0.52], [0.56, 0.14, 0.4]]) P.detail(ell(x + a * r, y + b * r, q * r * 1.15, q * r), rad(x + a * r - 2, y + b * r - 2, r, [[0, '#ffffff'], [1, '#dfe7fa']]));
};
const farIsle = ([, , w, i]) => pc(`far:isle${i}`, [-w - 22, -70, w + 22, w * 0.74 + 60], (P) => {
  if (i === 0) {
    // a wood with one long cloud pulled over the lot of them
    for (const [x, r] of [[-34, 12], [-14, 16], [10, 14], [31, 11]]) softTree(P, x, 0, r, FTREE, '#b4a6bc', x);
    for (const [x, y, r] of [[-38, -20, 11], [-22, -30, 14], [-2, -34, 15], [18, -28, 13], [35, -19, 10]]) P.detail(ell(x, y, r * 1.2, r), rad(x - 3, y - 4, r * 1.4, [[0, '#ffffff'], [1, '#d9e3f9']]));
  } else if (i === 1) {
    // one tall tree on its own, hoping
    softTree(P, 2, 0, 24, FTREE, '#b4a6bc', 5);
    cap(P, 2, -44, 20);
  } else if (i === 2) {
    // a row of something clipped, and a windsock
    P.detail(poly(cr([[-46, 2], [-47, -12], [-30, -16], [-8, -14], [6, -17], [8, 2]], true, 5)), lin(0, -16, 0, 2, [[0, FTREE[0]], [1, FTREE[2]]]));
    for (const x of [-38, -20, -3]) cap(P, x, -15, 9);
    P.detail(poly([[33, 2], [34, -42], [35.6, -42], [36, 2]]), '#b4a6bc');
    P.detail(poly(cr([[35, -42], [50, -38], [62, -33], [60, -30], [48, -32], [35, -34]], true, 4)), '#f6c4c8');
    P.detail(poly([[42, -40], [47, -38.8], [46, -32.4], [41.6, -33.4]]), '#fffaf6');
  } else if (i === 3) {
    // water going over the side of it, thinning to nothing long before anywhere
    softTree(P, -20, 0, 13, FTREE, '#b4a6bc', 8);
    cap(P, -20, -24, 11);
    P.detail(ell(16, 1, 15, 3), '#c9ecf6');
  } else {
    // one that didn't want to be out in the weather, and brought its glass bell
    softTree(P, 0, 0, 17, FTREE, '#b4a6bc', 11);
    const bell = poly(cr([[-25, 1], [-26, -26], [-18, -46], [0, -54], [18, -46], [26, -26], [25, 1]], false, 6));
    P.detail(bell, lin(-25, 0, 25, 0, [[0, 'rgba(236,255,252,0.75)'], [0.3, 'rgba(214,244,244,0.3)'], [0.8, 'rgba(196,234,240,0.4)'], [1, 'rgba(160,212,226,0.8)']]));
    P.detail(ell(0, -57, 4.4, 4), '#e4f8f6');
    P.detail(poly(cr([[-20, -8], [-21, -26], [-14, -41], [-12, -39], [-17, -25], [-16.6, -9]], true, 5)), 'rgba(255,255,255,0.85)');
  }
  const puffs = [];
  for (let k = 0; k < 9; k++) {
    const u = -1 + (2 * k) / 8;
    puffs.push([u * w, 9 + (1 - u * u) * w * 0.34, 9 + 7 * rnd(i * 5 + k)]);
  }
  for (let k = 0; k < 4; k++) puffs.push([(-0.5 + k / 3) * w, 10 + w * 0.2, 13]);
  cloudHeap(P, puffs, [[-w, 3], [w, 3], [w * 0.5, w * 0.42], [-w * 0.5, w * 0.42]], { line: false, tones: ['#f6faff', '#e3ecfd', '#cbdaf8', '#b4c8f2', '#8fa4de'], dark: 0.14, warm: 0.06 });
  P.detail(poly(cr([[-w, 1], [-w * 0.5, -2.4], [0, -1.4], [w * 0.5, -2.6], [w, 1], [w * 0.8, 6], [w * 0.4, 4.6], [0, 8], [-w * 0.45, 5], [-w * 0.82, 7]], true, 6)), lin(0, -3, 0, 8, [[0, FT[0]], [0.5, FT[1]], [1, FT[2]]]));
  if (i === 3) {
    const foot = w * 0.74 + 56;
    P.detail(poly(cr([[7, 1], [25, 1], [26, 12], [28, foot], [5, foot], [7, 12]], true, 4)), lin(0, 0, 0, foot, [[0, '#ffffff'], [0.3, 'rgba(206,240,252,0.95)'], [1, 'rgba(206,240,252,0)']]));
    for (const x of [11, 17, 22]) P.detail(poly([[x, 3], [x + 1.6, 3], [x + 2.4, foot * 0.7], [x - 0.6, foot * 0.7]]), lin(0, 0, 0, foot * 0.7, [[0, 'rgba(255,255,255,0.95)'], [1, 'rgba(255,255,255,0)']]));
  }
  // (the air between here and there)
  P.detail(poly([[-w - 22, -70], [w + 22, -70], [w + 22, w + 60], [-w - 22, w + 60]]), 'rgba(186,212,248,0.3)', { comp: 'source-atop' });
}, { lw: 0 });
// (where on each the blossom comes out: along its turf, and up in what grows there: [x, y, how far about])
const UP = [[[-30, -14, 9], [-8, -18, 11], [14, -15, 10], [32, -12, 7]], [[2, -28, 17]], [[-38, -8, 7], [-20, -8, 9], [-3, -8, 8]], [[-20, -15, 9]], [[0, -19, 12]]];
const farBloom = ([, , w, i]) => pc(`far:bloom${i}`, [-w - 10, -54, w + 10, 14], (P) => {
  const one = (x, y, k) => {
    const c = BLOOMS[(k + i) % 5];
    P.detail(ell(x, y, 2.3, 2), mixHex(c[1], '#cfe0fa', 0.3));
    P.detail(ell(x - 0.5, y - 0.5, 1.1, 0.9), c[0]);
  };
  for (let k = 0; k < w * 0.5; k++) one((2 * rnd(k * 3.3 + i) - 1) * w * 0.92, -1.6 + 4.4 * rnd(k * 2.1), k);
  for (const [x, y, r] of UP[i]) for (let k = 0; k < r * 1.1; k++) {
    const a = k * 2.4;
    const q = r * Math.sqrt((k + 0.5) / (r * 1.1));
    one(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7, k + 2);
  }
}, { lw: 0 });

// ---------- the near bank ----------
const BW = 480;
const bankPiece = (i) => pc(`far:bank${i}`, [0, -120, BW, 190], (P) => {
  // two rows of it, the back one hazier; its line and its puffs run on from one stretch to the next
  for (const [row, [lift, r, tones, dark]] of [[70, 34, ['#eef4ff', '#dce8fc', '#c8d9f8', '#b9cdf4', '#8fa6e0'], 0.16], [18, 40, ['#e4eefe', '#d0e0fa', '#bacff4', '#a9c1ef', '#839cdc'], 0.2]].entries()) {
    const step = 60;
    const puffs = [];
    for (let k = -3; k * step < BW + 170; k++) {
      const K = pmod(i * BW + k * step, BW * 4); // (the four stretches come round again)
      const s = K / step + row * 90;
      const y = -lift + 16 * Math.sin((K / (BW * 4)) * TAU * 3 + row * 2) + 12 * rnd(s);
      puffs.push([k * step + 18 * rnd(s * 3), y, r * (0.8 + 0.5 * rnd(s * 7))]);
      puffs.push([k * step + 26, y + r * 0.9, r * 1.1]);
    }
    const all = new Path2D();
    for (const [x, y, q] of puffs) all.addPath(ell(x, y, q * 1.15, q));
    all.addPath(poly([[-90, 0], [BW + 90, 0], [BW + 90, 200], [-90, 200]]));
    P.detail(all, lin(0, -lift - r, 0, 120, [[0, tones[0]], [0.3, tones[1]], [0.65, tones[2]], [1, tones[3]]]));
    for (const [x, y, q] of puffs) {
      P.detail(ell(x + q * 0.4, y + q * 0.55, q * 1.2, q), rad(x + q * 0.4, y + q * 0.55, q * 1.2, [[0, rgba(tones[4], dark)], [1, rgba(tones[4], 0)]]), { clip: all });
      P.detail(ell(x - q * 0.2, y - q * 0.3, q, q * 0.8), rad(x - q * 0.3, y - q * 0.45, q, [[0, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]), { clip: all });
    }
  }
}, { lw: 0 });

const soft = (ctx, x, y, r, a, c, ry = r) => {
  if (a <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / r);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, `rgba(${c},${a})`);
  g.addColorStop(0.35, `rgba(${c},${a * 0.5})`);
  g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();
};

export function drawBottleFar(ctx, cam, width, height, time, layerY, map) {
  const bottom = Math.max(1, map.height - height);
  const c = Math.round(clamp(1 - (cam.y - 110) / (bottom - 110), 0, 1) * 128) / 128;
  const night = clamp(((map.night ?? 0) - 0.1) / 0.6, 0, 1);
  const g = ctx.createLinearGradient(0, 0, 0, height);
  [0, 1, 2].forEach((k) => g.addColorStop([0, 0.5, 0.96][k], mixHex(skyAt(c, k), NIGHT[k], Math.round(night * 58) / 64)));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  const dark = Math.max(night, 0.8 * ramp(0.72, 1, c));
  map.fpMoon = null;

  // the stars: out early up at the terrace
  if (dark > 0.02) {
    for (const s of STARS) {
      const a = dark * (0.4 + 0.6 * Math.sin((time / s.per) * TAU + s.off) ** 2);
      ctx.fillStyle = `rgba(255,251,232,${a})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height * 0.8, s.s, 0, TAU);
      ctx.fill();
      if (s.s > 1.3) soft(ctx, s.x * width, s.y * height * 0.8, s.s * 5, a * 0.4, '255,246,220');
    }
  }
  // the sun, up on the left where the light comes from; at night the moon in its place
  const [sx, sy] = [width * 0.2, 66 + 34 * c];
  if (night < 0.98) {
    soft(ctx, sx, sy, 190, 0.5 * (1 - night), '255,246,206');
    ctx.fillStyle = `rgba(255,253,238,${1 - night})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 20, 0, TAU);
    ctx.fill();
  }
  if (night > 0.02) {
    soft(ctx, sx, sy, 96, 0.4 * night, '226,228,255');
    ctx.save();
    ctx.globalAlpha = night;
    ctx.fillStyle = '#fdf8ec';
    ctx.beginPath();
    ctx.arc(sx, sy, 16, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(214,206,236,0.6)';
    for (const [a, b, r] of [[-4, -3, 4.2], [5, 5, 2.6]]) {
      ctx.beginPath();
      ctx.arc(sx + a, sy + b, r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    map.fpMoon = [sx, sy];
  }
  map.skyLights = [];
  // high thin cloud, combed out by the wind
  for (let i = 0; i < 6; i++) {
    const x = pmod(i * 190 + time * (2.4 + (i % 3) * 0.8) - cam.x * 0.02, width + 360) - 180;
    const y = 34 + ((i * 53) % 130);
    soft(ctx, x, y, 130, 0.5 - night * 0.25, '255,255,255', 5 + (i % 3) * 2);
    soft(ctx, x + 60, y + 7, 90, 0.4 - night * 0.2, '255,255,255', 3.6);
  }

  // the towers
  const ty = layerY(34, TOWER_F);
  // (the screen and a whole cloud either side of it, so none ever blinks out in sight)
  const span = width + 440;
  both2(ctx, peakPiece(), 356 - cam.x * TOWER_F, ty - 108);
  for (const [v, x0, dy, s] of TOWERS) {
    const x = pmod(x0 + time * 0.5 - cam.x * TOWER_F + 216, span) - 216;
    if (x - wideOf(v) * s > width || x + wideOf(v) * s < 0) continue;
    ctx.save();
    ctx.translate(x, ty + dy);
    ctx.scale(s, s);
    both(ctx, towerPiece(v));
    ctx.restore();
  }
  soft(ctx, width * 0.5, ty + 6, width * 0.75, 0.75 - night * 0.45, '255,244,238', 44);
  if (ty < height) {
    // (the haze they stand in, thickening downward)
    const z = ctx.createLinearGradient(0, ty - 46, 0, ty + 60);
    z.addColorStop(0, 'rgba(236,240,253,0)');
    z.addColorStop(1, `rgba(236,240,253,${0.9 - night * 0.5})`);
    ctx.fillStyle = z;
    ctx.fillRect(0, ty - 46, width, Math.max(0, height - ty + 46));
  }

  // the far garden, rising and sinking
  ISLES.forEach((q, i) => {
    const x = q[0] - cam.x * ISLE_F;
    const y = layerY(q[1], ISLE_F) + 3.4 * Math.sin(time * 0.34 + i * 1.9);
    if (x < -100 || x > width + 100 || y < -80 || y > height + 60) return;
    both2(ctx, farIsle(q), x, y);
    const b = blown(map, 0.25 * i);
    if (b > 0.01) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, 0.4 + 0.6 * b);
      ctx.globalAlpha = Math.min(1, b * 1.4);
      both(ctx, farBloom(q));
      ctx.restore();
    }
  });

  // the near bank
  const by = layerY(16, BANK_F);
  if (by - 130 < height) {
    const ox = cam.x * BANK_F - time * 1.6;
    for (let i = Math.floor(ox / BW); i * BW < ox + width; i++) both2(ctx, bankPiece(pmod(i, 4)), Math.round((i * BW - ox) * 3) / 3, by);
    // the gust combing a little off its top
    for (let k = 0; k < 7; k++) {
      const u = pmod(time * 0.11 + k / 7, 1);
      soft(ctx, u * (width + 200) - 100, by - 92 - 8 * Math.sin(u * 9 + k), 46, 0.5 * Math.sin(Math.PI * u), '255,255,255', 8);
    }
  }
}
const both2 = (ctx, p, x, y) => {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, p);
  ctx.restore();
};
export { BW, TAU };
