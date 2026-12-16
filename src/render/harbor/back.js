// Behind Pastel Harbor: a sea with no wind on it, flat as a mirror from the sky to the town's own hulls, a low pale sun,
// the fleet that cannot sail with its canvas hanging, and the rest of it moored behind the streets, half painted too.
// Layers and how much each moves with you: layout.js BACK. `rise` is how far the camera has climbed from the street.
import { TAU, piece, poly, ell, lin, rad, rgba, lerp, ribbon } from '../bossart/kit.js';
import { hash, rect, both, glow } from './paint.js';
import { BACK } from './layout.js';
import { sky, COTTAGE, landAt, lands, farship, moored } from './far.js';
import { phase } from '../phase.js';

const F = BACK.map((b) => b.f);
const VIEW = 640;
const span = (L, f) => Math.ceil(L.WIDTH * f + VIEW + 40);

const SUN = { u: 0.63, up: 34, r: 21 };
const sun = () => piece('hb:sun:far', [-110, -110, 110, 110], (P) => {
  P.detail(ell(0, 0, 108, 108), rad(0, 0, 108, [[0, rgba('#fff6d0', 0.75)], [0.3, rgba('#ffe6b0', 0.32)], [1, rgba('#ffe0b0', 0)]]));
  P.detail(ell(0, 0, SUN.r, SUN.r), rad(-4, -5, SUN.r * 1.3, [[0, '#ffffff'], [0.6, '#fff8dc'], [1, '#ffe8b0']]));
}, { lw: 0 });

// ---------- the sea ----------
const sea = (w, h) => piece(`hb:sea:${w}:${h}:far`, [0, -1, w, h], (P) => {
  P.detail(rect(0, -1, w, h + 2), lin(0, 0, 0, h, [[0, '#ffe2cc'], [0.035, '#f2cfd8'], [0.1, '#c4cce8'], [0.22, '#9ad4dc'], [0.5, '#64bcc8'], [1, '#3c90ac']]));
  for (let k = 0; k < 46; k++) {
    const u = hash(k * 2.3) ** 1.6;
    const y = 4 + u * (h - 8);
    const l = (20 + 90 * hash(k)) * (0.4 + u * 1.6);
    P.detail(poly(ribbon([[w * hash(k * 3.1) - l / 2, y], [w * hash(k * 3.1) + l / 2, y + 0.4]], (q) => (0.8 + 3.2 * u) * Math.sin(Math.PI * Math.min(1, q + 0.02)), { n: 6 })), rgba(k % 3 ? '#ffffff' : '#f4b8cc', 0.2 + 0.12 * hash(k + 7)));
  }
}, { lw: 0 });

// the rest of the fleet, behind the town: few, far apart and pale
const MOOR = { step: 372 };

const STARS = Array.from({ length: 90 }, (_, k) => [hash(k * 1.3), hash(k * 2.7) ** 1.3, 0.6 + 0.9 * hash(k * 5.9), hash(k * 7.1) * 9]);
const STREAK = Array.from({ length: 34 }, (_, k) => [hash(k * 3.3), hash(k * 1.9 + 2), hash(k * 4.7)]);

export function drawFar(ctx, cam, width, height, time, map, L, wind = 0) {
  const night = map.night ?? 0;
  const rise = L.GY - height * 0.62 - cam.y;
  const yOf = (base, f) => base + rise * f;
  const HZ = yOf(height * 0.4, 0.07); // the horizon
  const flip = (pc, x, y, a, sy = -0.72) => {
    const k = ctx.globalAlpha;
    ctx.globalAlpha = k * a;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, sy);
    both(ctx, pc);
    ctx.restore();
    ctx.globalAlpha = k;
  };
  const put = (pc, x, y) => {
    ctx.save();
    ctx.translate(x, y);
    both(ctx, pc);
    ctx.restore();
  };
  const W = Math.ceil(width);
  const H = Math.ceil(height);
  put(sky(W, H), 0, 0);
  const sx = width * SUN.u - cam.x * F[0];
  const sy = HZ - SUN.up;
  put(sun(), sx, sy);
  if (night > 0.01) {
    // the night laid over the day, then what only shows in it
    ctx.fillStyle = `rgba(20,24,84,${0.82 * night})`;
    ctx.fillRect(0, 0, width, HZ + 1);
    glow(ctx, width * 0.5, HZ, width * 0.7, '#8a6ad0', 0.5 * night, 60);
    for (const [u, v, r, p] of STARS) {
      const y = v * (HZ - 14) * 0.98;
      ctx.fillStyle = `rgba(255,250,230,${night * (0.35 + 0.5 * (0.5 + 0.5 * Math.sin(time * 1.1 + p)))})`;
      ctx.beginPath();
      ctx.arc(u * width, y, r, 0, TAU);
      ctx.fill();
    }
  }
  // the sea, its far edge bright
  const deep = Math.max(H, 360) + 260;
  put(sea(W, deep), 0, HZ);
  // the sun's path on it: broken strokes that tremble in place
  const path = night > 0.5 ? '#f4f0ff' : '#fff4cc';
  const px = lerp(sx, width * 0.22, night);
  for (const [a, b, c] of STREAK) {
    const y = HZ + 2 + b * b * 120;
    const w = (6 + 26 * c) * (0.5 + b * 1.4);
    const x = px + (a - 0.5) * (10 + 46 * b);
    const k = 0.35 + 0.65 * Math.abs(Math.sin(time * (0.5 + a) + c * 20));
    ctx.fillStyle = rgba(path, 0.62 * k * (1 - b * 0.6));
    ctx.beginPath();
    ctx.ellipse(x, y, w * (0.6 + 0.4 * k), 0.7 + 1.3 * b, 0, 0, TAU);
    ctx.fill();
  }
  // the headlands, and themselves upside down
  const lw = span(L, F[1]);
  const lx = -cam.x * F[1];
  flip(lands(lw), lx, HZ, 0.34, -0.6);
  put(lands(lw), lx, HZ);
  {
    const u = COTTAGE;
    const [cx, cy] = [lx + u * lw + 3, HZ - landAt(u) - 11];
    // its smoke, one soft thread of it
    for (let k = 0; k < 14; k++) {
      const v = (time * 0.04 + k / 14) % 1;
      glow(ctx, cx + (1.5 + 5 * v) * Math.sin(v * 7 - time * 0.3) * v + 26 * wind * v, cy - v * 34, 2.4 + v * 6, '#fff4f2', 0.5 * Math.min(1, v * 8) * (1 - v) * (1 - night * 0.6));
    }
  }
  // the fleet that can't sail
  const fw = span(L, F[2]);
  // (once the wind is back they're under way, each at its own pace)
  const gone = phase(map, 'harbor:fleet', time, 5 * wind);
  for (let i = 0; i < 8; i++) {
    const back = i % 2;
    const x = ((40 + i * (fw / 8) + 30 * hash(i * 3) + gone * (back ? 0.7 : 1) * (i % 3 === 1 ? -1 : 1) + 60) % (fw + 120) + fw + 120) % (fw + 120) - 60 - cam.x * F[2];
    if (x < -60 || x > width + 60) continue;
    const y = yOf(height * 0.4, 0.07) + (back ? 5 : 13) + rise * 0.02;
    const s = back ? 0.62 : 0.92;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * (i % 3 === 1 ? -1 : 1), s);
    flip(farship(i), 0, 1, 0.36);
    both(ctx, farship(i));
    ctx.restore();
    if (night > 0.02) for (const q of [-14, 0, 14]) glow(ctx, x + q * s, y - 7 * s, 6, '#ffd070', 0.8 * night);
  }
  // rings where a fish came up and thought better of it
  for (let k = 0; k < 7; k++) {
    const n = Math.floor(time / 5 + k * 0.37);
    const u = (time / 5 + k * 0.37) % 1;
    const v = hash(n * 3.1 + k);
    const y = HZ + 24 + v * 90 + rise * 0.05;
    const x = (((hash(n * 1.7 + k * 9) * (width + 200) - cam.x * F[3]) % (width + 200)) + width + 200) % (width + 200) - 100;
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u) * (1 - night * 0.5)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, (3 + 16 * u) * (0.5 + v), (0.8 + 3 * u) * (0.5 + v), 0, 0, TAU);
    ctx.stroke();
  }
  if (night > 0.01) {
    // (the land and the far sails stand above the waterline, so the dark comes down over them as well)
    const dark = ctx.createLinearGradient(0, HZ - 92, 0, HZ - 30);
    dark.addColorStop(0, 'rgba(24,28,96,0)');
    dark.addColorStop(1, `rgba(24,28,96,${0.64 * night})`);
    ctx.fillStyle = dark;
    ctx.fillRect(0, HZ - 92, width, height - HZ + 94);
    const mx = width * 0.22;
    const my = Math.max(34, HZ - 96);
    glow(ctx, mx, my, 60, '#c8d4ff', 0.6 * night);
    ctx.fillStyle = `rgba(255,252,236,${night})`;
    ctx.beginPath();
    ctx.arc(mx, my, 15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(214,212,236,${0.7 * night})`;
    for (const [a, b, r] of [[-4, -3, 3.4], [5, 2, 2.6], [-2, 6, 2]]) {
      ctx.beginPath();
      ctx.arc(mx + a, my + b, r, 0, TAU);
      ctx.fill();
    }
    for (const [a, b, c] of STREAK) {
      const y = HZ + 3 + b * b * 130;
      ctx.fillStyle = `rgba(236,240,255,${0.5 * night * (0.3 + 0.7 * Math.abs(Math.sin(time * (0.5 + a) + c * 20))) * (1 - b * 0.6)})`;
      ctx.beginPath();
      ctx.ellipse(mx + (a - 0.5) * (8 + 40 * b), y, (5 + 20 * c) * (0.5 + b), 0.7 + 1.2 * b, 0, 0, TAU);
      ctx.fill();
    }
    map.skyLights = [{ x: mx, y: my, r: 15, hole: 1.15, glow: false }];
  } else map.skyLights = null;
  // the rest of the fleet, moored behind the town
  const my0 = L.GY - cam.y - 34 - rise * (1 - F[4]);
  const mw = span(L, F[4]);
  for (let i = 0; i * MOOR.step < mw + 100; i++) {
    const x = 30 + i * MOOR.step + 16 * (hash(i * 2.3) - 0.5) - cam.x * F[4];
    if (x < -175 || x > width + 175) continue;
    const pc = moored(i % 6);
    flip(pc, x, my0 + 3, 0.2, -0.8);
    // each rocks on her own rope, slow and a little (more once there's a breeze)
    rock(ctx, x, my0, i, time, wind, () => {
      put(pc, x, my0);
    });
  }
  if (night > 0.02) {
    const g = ctx.createLinearGradient(0, my0 - 210, 0, my0 - 60);
    g.addColorStop(0, `rgba(24,26,88,${0.1 * night})`);
    g.addColorStop(1, `rgba(24,26,88,${0.46 * night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i * MOOR.step < mw + 100; i++) {
      const x = 30 + i * MOOR.step + 16 * (hash(i * 2.3) - 0.5) - cam.x * F[4];
      if (x > -160 && x < width + 160) rock(ctx, x, my0, i, time, wind, () => {
        for (let k = 0; k < 3; k++) glow(ctx, x + (-113 + k * 10.6) * (i % 6 % 2 ? -1 : 1), my0 - 56 + k * 1.4, 9, '#ffcc70', 0.9 * night);
      });
    }
  }
}
function rock(ctx, x, y, i, time, wind, draw) {
  ctx.save();
  ctx.translate(x, y + 1.3 * Math.sin(time * 0.9 + i * 2.3));
  ctx.rotate((0.011 + 0.006 * wind) * Math.sin(time * 0.62 + i * 1.9));
  ctx.translate(-x, -y);
  draw();
  ctx.restore();
}
