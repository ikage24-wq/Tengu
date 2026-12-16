// Starfall Heights' far view (index.js drawStarBack; layout.js BACK lists its layers): the sky with its stars out, the great
// river of them across it, older moons than the rack can hold hanging off into the distance, the neighbours, and the far
// moondust where stars have been landing for ever.
import { BACK } from './layout.js';
import { turnOf } from './turn.js';
import { pc, poly, ell, lin, rad, rgba, mixHex, clamp, smoothU, rnd, soft, swell, pitted, both, TINTS, TAU } from './paint.js';

const [, RIVER_F, MOONS_F, NEAR_F, DUNE_F] = BACK.map((b) => b.f);
const pmod = (a, b) => ((a % b) + b) % b;
// [how far up (0 the dust, 1 the crown), the sky's top, middle and foot]
const SKIES = [
  [0, '#4a4a9e', '#8f7cc4', '#f7c3b6'],
  [0.4, '#3c3f92', '#7a6cbc', '#eab2bc'],
  [0.75, '#2e3180', '#6257ac', '#cf9cc0'],
  [1, '#262a70', '#4f4a9e', '#b48ac0'],
];
const NIGHT = ['#171b4e', '#2f2f78', '#6a5a9e'];
const FULL = ['#5a6ac8', '#a9a4e6', '#ffe6cc'];
const skyAt = (c, k) => {
  for (let i = 1; i < SKIES.length; i++) {
    const [u1, ...b] = SKIES[i];
    const [u0, ...a] = SKIES[i - 1];
    if (c <= u1) return mixHex(a[k], b[k], (c - u0) / (u1 - u0));
  }
  return SKIES.at(-1)[k + 1];
};
const STARS = Array.from({ length: 96 }, (_, i) => ({ x: rnd(i * 3.1), y: rnd(i * 7.3) ** 1.2, s: 0.5 + 1.3 * rnd(i * 1.9) ** 3, per: 2.6 + 3 * rnd(i * 5.1), off: 7 * rnd(i), c: ['255,251,232', '226,234,255', '255,232,222'][i % 3] }));

// the river of stars: long soft drifts of light, a dark bank or two in it, and the dust of it
const RIVER = [980, 330];
const riverMid = (u) => 250 - 190 * u + 26 * Math.sin(u * 7);
const riverPiece = () => pc('far:river', [0, 0, ...RIVER], (P) => {
  const mid = riverMid;
  for (let i = 0; i < 26; i++) {
    const u = 0.1 + (0.8 * (i + 0.5)) / 26;
    const [x, y, r] = [u * RIVER[0], mid(u) + 22 * (rnd(i * 3) - 0.5), 46 + 34 * rnd(i * 7)];
    const k = Math.sin((Math.PI * (u - 0.07)) / 0.86) ** 0.6; // (nothing left of it at its picture's own ends)
    P.detail(ell(x, y, r * 1.5, r * 0.72, -0.2), rad(x, y, r * 1.4, [[0, rgba(['#cfc4ff', '#ffd2dc', '#bcd2ff'][i % 3], 0.2 * k)], [1, 'rgba(190,190,255,0)']]), { blur: 3 });
  }
  for (const [u0, u1, dy, w] of [[0.2, 0.52, 6, 15], [0.46, 0.8, -8, 11]]) P.detail(swell(Array.from({ length: 6 }, (_, i) => {
    const u = u0 + ((u1 - u0) * i) / 5;
    return [u * RIVER[0], mid(u) + dy + 7 * Math.sin(i * 2)];
  }), w, 8), 'rgba(58,50,128,0.3)', { blur: 6 });
  for (let i = 0; i < 230; i++) {
    const u = rnd(i * 1.7);
    const s = (rnd(i * 5.9) + rnd(i * 2.3) - 1) * 78;
    const r = 0.4 + 0.8 * rnd(i * 9.1) ** 3;
    P.detail(ell(u * RIVER[0], mid(u) + s, r, r), rgba('#ffffff', (0.25 + 0.6 * rnd(i * 4.4)) * Math.sin(Math.PI * clamp(u, 0.02, 0.98)) ** 0.5));
  }
}, { lw: 0 });

// older moons, years of them: [x, how high over the dust (far layer), how big, how full, which colour]
const OLDER = [
  [196, 96, 15, 0.75, 3], [402, 214, 20, 1, 0], [560, 120, 11, 0.1, 4], [300, 372, 17, -0.3, 1], [655, 330, 14, 0.4, 2], [40, 300, 12, -0.5, 5], [742, 196, 17, 0.6, 5],
];
const olderPiece = (i) => {
  const [, , r, lit, t] = OLDER[i];
  return pc(`far:older${i}`, [-r - 3, -r - 46, r + 3, r + 3], (P) => {
    const c = TINTS[t].map((h) => mixHex(h, '#8f86cc', 0.34));
    P.detail(poly([[-0.4, -r - 44], [0.4, -r - 44], [0.5, -r], [-0.5, -r]]), lin(0, -r - 44, 0, -r, [[0, 'rgba(214,210,255,0)'], [1, 'rgba(214,210,255,0.6)']]));
    P.detail(ell(0, 0, r, r), 'rgba(92,84,162,0.34)');
    const pts = [];
    for (let k = 0; k <= 20; k++) pts.push([-Math.sin((k / 20) * Math.PI) * r, -Math.cos((k / 20) * Math.PI) * r]);
    for (let k = 20; k >= 0; k--) pts.push([Math.sin((k / 20) * Math.PI) * r * lit, -Math.cos((k / 20) * Math.PI) * r]);
    const m = poly(pts);
    P.detail(m, lin(-r, -r, r * 0.6, r, [[0, c[0]], [0.5, c[1]], [1, c[2]]]));
    pitted(P, m, [[-r * 0.46, -r * 0.2, r * 0.2, 0.9], [-r * 0.3, r * 0.42, r * 0.13, 0.9], [r * 0.16, -r * 0.5, r * 0.15, 0.9], [r * 0.4, r * 0.2, r * 0.19, 0.9]], c, 0.8);
  }, { lw: 0 });
};

// the Sky Garden's bottle on its cloud, and the pier's light on its own
const puffs = (P, list, [hi, lo]) => {
  // (run together into one cloud, lit along its top)
  const all = new Path2D();
  for (const [x, y, r] of list) all.addPath(ell(x, y, r * 1.5, r));
  P.detail(all, lin(0, Math.min(...list.map((q) => q[1] - q[2])), 0, Math.max(...list.map((q) => q[1] + q[2])), [[0, hi], [1, lo]]));
};
const haze = (P) => P.detail(poly([[-100, -90], [100, -90], [100, 40], [-100, 40]]), 'rgba(126,114,194,0.4)', { comp: 'source-atop' });
const CLOUDS = ['#d9cdf2', '#9f8fd2'];
const bottleIsle = () => pc('far:bottle', [-96, -62, 96, 36], (P) => {
  puffs(P, [[-58, 10, 12], [-30, 14, 15], [2, 14, 17], [34, 13, 15], [62, 11, 11]], CLOUDS);
  const b = soft([[-52, 6], [-57, -14], [-46, -30], [-20, -38], [10, -44], [26, -46], [40, -54], [56, -59], [60, -50], [46, -42], [36, -32], [24, -16], [0, -2], [-26, 6]], 6);
  P.detail(b, lin(-50, -50, 30, 10, [[0, 'rgba(206,244,240,0.85)'], [1, 'rgba(134,178,206,0.75)']]));
  P.detail(soft([[-46, 4], [-36, -8], [-12, -11], [8, -14], [16, -10], [0, -2], [-24, 5]]), '#8cb8a8', { clip: b });
  P.detail(swell([[-48, -16], [-36, -29], [-8, -36], [16, -41]], 3), 'rgba(255,255,255,0.85)');
  puffs(P, [[-46, 18, 11], [-10, 22, 14], [26, 21, 12], [50, 17, 9]], CLOUDS);
  haze(P);
}, { lw: 0 });
const pierIsle = () => pc('far:pier', [-84, -84, 84, 36], (P) => {
  puffs(P, [[-46, 10, 12], [-18, 13, 15], [14, 13, 15], [44, 10, 12]], CLOUDS);
  P.detail(poly([[-60, -1], [34, -1], [34, 3], [-60, 3]]), '#8a6a9a');
  for (const x of [-54, -36, -18]) P.detail(poly([[x, 2], [x + 2.4, 2], [x + 2.4, 16], [x, 16]]), '#7d6098');
  const t = poly([[10, 0], [14, -58], [26, -58], [30, 0]]);
  P.detail(t, lin(10, 0, 30, 0, [[0, '#f4e4f2'], [1, '#a892cc']]));
  P.detail(poly([[8, -44], [32, -44], [32, -32], [8, -32]]), '#c888b0', { clip: t });
  P.detail(soft([[13, -58], [14, -68], [20, -74], [26, -68], [27, -58]]), '#8f79b8');
  P.detail(ell(20, -62, 4, 4), '#fff6d2');
  puffs(P, [[-28, 19, 12], [6, 21, 13], [36, 17, 10]], CLOUDS);
  haze(P);
}, { lw: 0 });

// the far dust: two rows of dunes, with the rims of old craters in them
const DW = 480;
const dunePiece = (i) => pc(`far:dunes${i}`, [0, -110, DW, 220], (P) => {
  for (const [row, [lift, c]] of [[64, ['#b3a3da', '#9a8bcd', '#8577bd']], [14, ['#a596d4', '#8a7cc4', '#7266b0']]].entries()) {
    const wave = (x) => {
      const u = ((i * DW + x) / (DW * 4)) * TAU; // (the four stretches come round again)
      return -lift - 15 * Math.sin(u * 5 + row * 2) - 9 * Math.sin(u * 11 + row) - 5 * Math.sin(u * 23 + 1);
    };
    const top = [];
    for (let x = -6; x <= DW + 6; x += 6) top.push([x, wave(x)]);
    const d = poly([...top, [DW + 6, 226], [-6, 226]]);
    P.detail(d, lin(0, -lift - 26, 0, 120, [[0, c[0]], [0.36, c[1]], [1, c[2]]]));
    P.detail(poly([...top, ...[...top].reverse().map(([x, y]) => [x, y + 3 + 2.4 * Math.sin(x * 0.04)])]), 'rgba(244,232,255,0.5)');
    for (let k = 0; k < 1; k++) {
      const x = 110 + 260 * rnd(i * 5 + row * 9);
      const y = Math.max(wave(x), wave(x - 40), wave(x + 40)) + 14 + 8 * rnd(i);
      const r = 20 + 24 * rnd(i * 3 + row);
      P.detail(ell(x, y - 1, r * 1.16, r * 0.25), 'rgba(244,232,255,0.5)', { clip: d });
      P.detail(ell(x, y, r, r * 0.19), lin(0, y - r * 0.2, 0, y + r * 0.2, [[0, 'rgba(96,84,164,0.75)'], [1, 'rgba(176,162,222,0.8)']]), { clip: d });
    }
  }
}, { lw: 0 });

const glowAt = (ctx, x, y, r, a, c, ry = r) => {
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
const put = (ctx, p, x, y) => {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, p);
  ctx.restore();
};

export function drawStarFar(ctx, cam, width, height, time, layerY, map) {
  const bottom = Math.max(1, map.height - height);
  const c = Math.round(clamp(1 - (cam.y - 120) / (bottom - 120), 0, 1) * 128) / 128;
  const night = clamp(((map.night ?? 0) - 0.1) / 0.6, 0, 1);
  const full = Math.round(turnOf(map).full * 32) / 32;
  const g = ctx.createLinearGradient(0, 0, 0, height);
  [0, 1, 2].forEach((k) => g.addColorStop([0, 0.5, 0.98][k], mixHex(mixHex(skyAt(c, k), NIGHT[k], Math.round(night * 54) / 64), FULL[k], full * 0.62)));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  map.skyLights = [];
  const out = 1 - 0.6 * full;

  const ry = height * 0.12 + 40 * c - 30;
  ctx.save();
  ctx.globalAlpha = out * (0.8 + 0.2 * night);
  put(ctx, riverPiece(), (width - RIVER[0]) / 2 - (cam.x - map.width / 2) * RIVER_F, ry);
  ctx.restore();
  // (it does flow, if you watch: stars going along it, the middle ones faster)
  const rx = (width - RIVER[0]) / 2 - (cam.x - map.width / 2) * RIVER_F;
  for (let i = 0; i < 64; i++) {
    const off = rnd(i * 2.9) + rnd(i * 8.3) - 1;
    const pace = 0.016 - 0.009 * Math.abs(off);
    const p = pmod(time * pace + rnd(i * 6.7), 1);
    const [x, y] = [rx + p * RIVER[0], ry + riverMid(p) + off * 74];
    if (x < -8 || x > width + 8) continue;
    const a = out * Math.sin(Math.PI * p) ** 0.5 * (0.35 + 0.65 * Math.sin(time * 1.9 + i * 2.3) ** 2);
    const r = 0.9 + 0.9 * rnd(i * 4.7) ** 2;
    if (r > 1.2) glowAt(ctx, x, y, 8, 0.5 * a, '226,226,255');
    ctx.fillStyle = `rgba(250,248,255,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  // (a light running slowly along it)
  const ru = pmod(time / 26, 1);
  glowAt(ctx, width * (1.2 * ru - 0.1), ry + 250 - 190 * ru, 90, 0.16 * out * Math.sin(Math.PI * ru), '236,228,255', 44);
  for (const s of STARS) {
    const a = out * (0.45 + 0.55 * Math.sin((time / s.per) * TAU + s.off) ** 2);
    const [x, y] = [s.x * width, s.y * height * 0.86];
    ctx.fillStyle = `rgba(${s.c},${a})`;
    ctx.beginPath();
    ctx.arc(x, y, s.s, 0, TAU);
    ctx.fill();
    if (s.s > 1.25) glowAt(ctx, x, y, s.s * 5, a * 0.42, s.c);
  }
  // one lets go, now and then, and comes down slowly
  const k = Math.floor(time / 7);
  const u = (time / 7 - k) * 2.2;
  if (u < 1) {
    const [x, y] = [width * (0.15 + 0.6 * rnd(k * 3.3)) + u * 130, height * 0.1 * rnd(k * 7) + u * height * 0.5];
    const a = Math.sin(Math.PI * u) * out;
    const tail = ctx.createLinearGradient(x, y, x - 64, y - 88);
    tail.addColorStop(0, `rgba(255,246,206,${0.75 * a})`);
    tail.addColorStop(1, 'rgba(255,246,206,0)');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 1.4);
    ctx.lineTo(x - 64, y - 88);
    ctx.lineTo(x - 2, y + 1.4);
    ctx.fill();
    glowAt(ctx, x, y, 13, a, '255,248,214');
  }

  // the older moons, each on its thread
  OLDER.forEach((q, i) => {
    const x = q[0] - cam.x * MOONS_F;
    const y = layerY(q[1], MOONS_F) + 1.6 * Math.sin(time * 0.4 + i * 2.1);
    if (x < -60 || x > width + 60 || y < -60 || y > height + 80) return;
    if (full > 0) glowAt(ctx, x, y, q[2] * 2.4, 0.5 * full, '255,244,206');
    put(ctx, olderPiece(i), x, y);
  });
  // the neighbours
  for (const [p, x0, up, i] of [[bottleIsle, 104, 250, 0], [pierIsle, 790, 330, 1]]) {
    const x = x0 - cam.x * NEAR_F;
    const y = layerY(up, NEAR_F) + 3 * Math.sin(time * 0.36 + i * 2);
    if (x < -120 || x > width + 120 || y < -60 || y > height + 90) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.62, 0.62);
    both(ctx, p());
    ctx.restore();
    if (i) {
      const a = Math.max(0, Math.sin(time * 0.8)) ** 3;
      glowAt(ctx, x + 12, y - 38, 12 + 20 * a, 0.5 + 0.4 * a, '255,244,206');
    }
  }

  // the haze over the dust, and the dust
  const by = layerY(18, DUNE_F);
  if (by - 170 < height) {
    glowAt(ctx, width / 2, by - 60, width * 0.8, 0.5 - 0.25 * night + 0.3 * full, '255,220,214', 70);
    const ox = cam.x * DUNE_F;
    for (let i = Math.floor(ox / DW); i * DW < ox + width; i++) {
      put(ctx, dunePiece(pmod(i, 4)), Math.round((i * DW - ox) * 3) / 3, by);
      for (let q = 0; q < 4; q++) {
        const a = smoothU(0.5 + 0.5 * Math.sin(time * 0.7 + q * 2.4 + i * 1.3));
        const [x, y] = [i * DW - ox + 50 + q * 118 + 50 * rnd(i * 7 + q), by - 14 + 24 * rnd(i * 3 + q * 5)];
        glowAt(ctx, x, y, 7 + 9 * a, 0.3 + 0.5 * a, ['255,240,186', '255,216,214', '206,224,255'][q % 3]);
      }
    }
    if (full > 0) {
      const m = ctx.createLinearGradient(0, by - 90, 0, by + 60);
      m.addColorStop(0, 'rgba(255,248,226,0)');
      m.addColorStop(1, `rgba(255,248,226,${0.42 * full})`);
      ctx.fillStyle = m;
      ctx.fillRect(0, by - 90, width, height);
    }
  }
}
