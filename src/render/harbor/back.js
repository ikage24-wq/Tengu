// Behind Pastel Harbor: a sea with no wind on it, flat as a mirror from the sky to the town's own hulls, a low pale sun,
// the fleet that cannot sail with its canvas hanging, and the rest of it moored behind the streets, half painted too.
// Layers and how much each moves with you: layout.js BACK. `rise` is how far the camera has climbed from the street.
import { TAU, piece, poly, ell, cr, lin, rad, rgba, mixHex, lerp, ribbon } from '../bossart/kit.js';
import { TAR, PAINTS, hash, rect, soft, smooth, brushEdge, both, glow } from './paint.js';
import { BACK } from './layout.js';
import { phase } from '../phase.js';

const F = BACK.map((b) => b.f);
const VIEW = 640;
const HAZE = '#f2cfd4';
const haze = (c, k) => mixHex(c, HAZE, k);
const span = (L, f) => Math.ceil(L.WIDTH * f + VIEW + 40);

// ---------- the sky ----------
const sky = (w, h) => piece(`hb:sky:${w}:${h}:far`, [0, 0, w, h], (P) => {
  P.detail(rect(0, 0, w, h), lin(0, 0, 0, h * 0.66, [[0, '#7ea4e6'], [0.3, '#b4b2ec'], [0.56, '#f0c0d8'], [0.78, '#ffd6bc'], [1, '#ffeccc']]));
  // long still clouds, laid on with three strokes each and left there for weeks
  for (let k = 0; k < 11; k++) {
    const x = w * (hash(k * 1.7) * 1.2 - 0.1);
    const y = h * (0.05 + 0.43 * hash(k * 2.9 + 1));
    const l = 60 + 130 * hash(k * 3.7);
    const up = 1 - y / (h * 0.55);
    for (let j = 0; j < 3; j++) {
      const q = (hash(k * 5 + j) - 0.5) * 40;
      P.detail(poly(ribbon(cr([[x - l * 0.5 + q, y + j * 4.4], [x + q, y + j * 4.4 - 3], [x + l * 0.5 + q, y + j * 4.4 + 1]], false, 8), (u) => (10 - j * 2.2) * Math.sin(Math.PI * Math.min(1, u + 0.03)) + 0.4, { n: 1 })), rgba(j === 0 ? '#ffffff' : j === 1 ? '#ffe6e0' : '#f4c4da', 0.42 + 0.2 * up), { blur: 0.8 });
    }
  }
}, { lw: 0 });
const SUN = { u: 0.63, up: 34, r: 21 };
const sun = () => piece('hb:sun:far', [-110, -110, 110, 110], (P) => {
  P.detail(ell(0, 0, 108, 108), rad(0, 0, 108, [[0, rgba('#fff6d0', 0.75)], [0.3, rgba('#ffe6b0', 0.32)], [1, rgba('#ffe0b0', 0)]]));
  P.detail(ell(0, 0, SUN.r, SUN.r), rad(-4, -5, SUN.r * 1.3, [[0, '#ffffff'], [0.6, '#fff8dc'], [1, '#ffe8b0']]));
}, { lw: 0 });

// ---------- the headlands ----------
const COTTAGE = 0.17;
const landAt = (u) => {
  const west = Math.max(0, 1 - u / 0.36);
  const east = Math.max(0, (u - 0.62) / 0.38);
  return 34 * Math.sin(west * 1.5) + 4 * Math.sin(u * 46) * Math.min(1, west * 6) + 40 * Math.sin(east * 1.5) + 4 * Math.sin(u * 39) * Math.min(1, east * 6);
};
const lands = (w) => piece(`hb:lands:${w}:far`, [-4, -64, w + 4, 4], (P) => {
  const top = [];
  for (let x = 0; x <= w; x += 6) top.push([x, 0.5 - landAt(x / w)]);
  const b = poly([[0, 1], ...top, [w, 1]]);
  P.detail(b, lin(0, 0, w, 0, [[0, haze('#c4d890', 0.35)], [0.36, haze('#e8d898', 0.45)], [0.62, haze('#88b0b0', 0.45)], [1, haze('#5c9890', 0.34)]]));
  // the Clover Hills side: fields quilted over it
  for (let k = 0; k < 13; k++) {
    const u = 0.01 + 0.026 * k;
    const y = -landAt(u);
    P.detail(poly(cr([[u * w - 12, y + 8 + 6 * hash(k)], [u * w, y + 5 + 5 * hash(k)], [u * w + 13, y + 8 + 6 * hash(k)], [u * w + 8, y + 16 + 5 * hash(k)], [u * w - 9, y + 16 + 5 * hash(k)]], true, 4)), rgba(['#f6d878', '#b0d080', '#f0b8b0', '#d8c4e8'][k % 4], 0.55), { clip: b });
  }
  const [cx, cy] = [COTTAGE * w, -landAt(COTTAGE)];
  P.detail(rect(cx - 5, cy - 5, 10, 7), '#fff0e0');
  P.detail(poly([[cx - 7, cy - 4], [cx, cy - 10], [cx + 7, cy - 4]]), '#e49c98');
  P.detail(rect(cx + 2, cy - 11, 2, 5), '#c08c98');
  // the Mossy Woods side: crowns packed along it
  for (let k = 0; k < 46; k++) {
    const u = 0.655 + 0.35 * (k / 45);
    const r = 6 + 5 * hash(k * 2.1);
    P.detail(ell(u * w, 2 - landAt(u) - r * 0.2, r, r * 0.86), haze(['#70a494', '#5c9488', '#84b4a0'][k % 3], 0.34 + 0.12 * hash(k)), {});
  }
  P.detail(rect(0, -9, w, 10), lin(0, -9, 0, 1, [[0, rgba('#ffeccc', 0)], [1, rgba('#ffeccc', 0.65)]]), { clip: b });
}, { lw: 0 });

// ---------- the becalmed fleet ----------
// a whole ship far off, sails hanging like washing; n its colours and rig, (0, 0) her waterline
const farship = (n) => piece(`hb:farship:${n}:far`, [-46, -84, 46, 5], (P) => {
  const C = [PAINTS.pink, PAINTS.mint, PAINTS.butter, PAINTS.lilac, PAINTS.sky][n % 5];
  const k = 0.5;
  const D = haze(TAR[2], k * 0.86);
  const S = haze('#fffaf0', 0.16);
  const h = poly(cr([[-34, -13], [-20, -9], [16, -9], [38, -15], [33, -2], [26, 2], [-27, 2], [-34, -4]], true, 4));
  for (const [x, t] of [[-19, 58], [2, 74], [22, 60]]) P.detail(poly([[x - 1.2, -8], [x - 0.7, -t], [x + 0.7, -t], [x + 1.2, -8]]), D);
  P.stroke([[34, -14], [45, -22]], D, 1.6);
  for (const [x, t, w] of [[-19, 54, 9], [2, 70, 11], [22, 56, 9]]) for (let j = 0; j < 2; j++) {
    const y = -t + j * (t * 0.4);
    const l = t * 0.34;
    if (n % 3 === 2 && j) continue;
    P.detail(smooth([[x - w, y], [x, y + 1.5], [x + w, y], [x + w * 0.86, y + l * 0.6], [x + w * 0.7, y + l], [x + w * 0.2, y + l * 0.9], [x - w * 0.34, y + l * 1.04], [x - w * 0.8, y + l * 0.92], [x - w * 0.92, y + l * 0.5]], 4), lin(x - w, 0, x + w, 0, [[0, S], [0.5, haze('#ffeedd', 0.25)], [1, haze('#dcb8cc', 0.3)]]));
    P.stroke([[x - w - 1, y], [x + w + 1, y]], D, 1.5);
    for (const q of [-0.4, 0.3]) P.stroke([[x + w * q, y + 2], [x + w * q * 0.9, y + l * 0.86]], rgba('#c898b4', 0.5), 1);
  }
  P.detail(h, lin(0, -14, 0, 2, [[0, haze(TAR[1], k)], [1, D]]));
  P.detail(poly([[-50, -30], [n % 2 ? 60 : 12, -30], [n % 2 ? 60 : 4, -4], [-50, -4]]), haze(C[1], 0.32), { clip: h });
  P.stroke([[-34, -10], [-20, -7], [16, -7], [37, -12.5]], rgba('#ffffff', 0.6), 1, { clip: h });
  for (let q = 0; q < 6; q++) P.detail(rect(-24 + q * 9, -6, 2.6, 2.2), D, { clip: h });
}, { lw: 0 });
const towboat = () => piece('hb:towboat:far', [-9, -8, 9, 3], (P) => {
  P.detail(poly(cr([[-8, -3], [8, -3], [5, 1.4], [-5, 1.4]], true, 3)), haze(TAR[2], 0.36));
  for (const [x, c] of [[-3, '#f07c74'], [2, '#6c9ce0']]) {
    P.detail(ell(x, -4, 1.7, 2.2), haze(c, 0.24));
    P.detail(ell(x, -6.6, 1.2, 1.2), haze('#f4c4a4', 0.2));
  }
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

// ---------- the rest of the fleet, behind the town ----------
// One of them, `n` her colour and how far the painters got; (0, 0) her waterline amidships
// (few, far apart and pale: what stands behind the street is there to be looked past, 2026-12-16)
const MOOR = { w: 262, step: 318 };
const moored = (n) => piece(`hb:moored:${n}:mid`, [-150, -268, 150, 8], (P) => {
  const C = [PAINTS.sky, PAINTS.pink, PAINTS.tar, PAINTS.mint, PAINTS.butter, PAINTS.coral][n % 6];
  const q = 0.7;
  const D = (c) => haze(c, q);
  const T = [D(TAR[0]), D(TAR[1]), D(TAR[2]), D(TAR[3])];
  const f = n % 2 ? -1 : 1;
  const at = (p) => p.map(([x, y]) => [x * f, y]);
  const masts = n % 2 ? [[-62, 178 + 24 * hash(n)], [30, 226 + 24 * hash(n + 1)]] : [[-8, 232 + 24 * hash(n + 1)]];
  // rigging first: shrouds fanning down to her rail, a stay from mast to mast
  for (const [x, t] of masts) for (const s of [-1, 1]) P.stroke(at([[x, -t * 0.86], [x + s * 30, -40]]), rgba(T[2], 0.5), 1.2);
  for (let k = 1; k < masts.length; k++) P.stroke(cr(at([[masts[k - 1][0], -masts[k - 1][1]], [(masts[k - 1][0] + masts[k][0]) / 2, -Math.min(masts[k - 1][1], masts[k][1]) * 0.86], [masts[k][0], -masts[k][1] * 0.9]]), false, 6), rgba(T[2], 0.7), 1.3);
  masts.forEach(([x, t], i) => {
    P.detail(poly(at([[x - 4, -30], [x - 2, -t], [x + 2, -t], [x + 4, -30]])), lin(-4, 0, 4, 0, [[0, T[1]], [1, T[2]]]));
    P.detail(ell(x * f, -t, 3, 3), D('#fcd25c'));
    for (let j = 0; j < 2; j++) {
      const y = -t * (0.88 - j * 0.3);
      const w = (36 + 13 * j) * (i === 1 ? 1.1 : 1);
      // furled, mostly; one hanging loose to dry
      if ((n + i + j) % 3 === 0) P.detail(smooth(at([[x - w * 0.9, y + 2], [x, y + 4], [x + w * 0.9, y + 2], [x + w * 0.76, y + 34], [x + w * 0.3, y + 42], [x - w * 0.2, y + 38], [x - w * 0.74, y + 43]]), 5), lin((x - w) * f, 0, (x + w) * f, 0, [[0, D('#fffaf0')], [1, D('#e4c4d0')]]));
      else {
        const l = [];
        for (let k = 0; k <= 16; k++) l.push([x - w * 0.92 + (w * 1.84 * k) / 16, y + 5 + 4.6 * Math.abs(Math.sin((k / 16) * Math.PI * 3)) * Math.min(1, k / 3, (16 - k) / 3)]);
        P.detail(poly(at([[x - w * 0.92, y], ...l, [x + w * 0.92, y]])), lin(0, y, 0, y + 11, [[0, D('#fffaf0')], [1, D('#dcc0d0')]]));
      }
      P.detail(poly(at([[x - w, y - 1.6], [x + w, y - 1.6], [x + w - 3, y + 2.4], [x - w + 3, y + 2.4]])), T[2]);
    }
  });
  // her hull, high stern to low waist to bow
  const hull = poly(cr(at([[-128, -74], [-96, -70], [-84, -50], [60, -46], [78, -58], [124, -70], [138, -82], [131, -44], [121, -12], [118, 6], [-120, 6], [-127, -26]]), true, 9));
  P.detail(hull, lin(0, -76, 0, 4, [[0, T[1]], [1, T[2]]]));
  const reach = [-40, 130, -140, 60, 10, 96][n % 6];
  if (reach > -130) {
    const e = [];
    for (let k = 0; k <= 16; k++) e.push([reach + 10 * Math.sin(k * 0.7 + n) + (k % 2 ? 5 : -5) * hash(k + n), -90 + k * 6]);
    const low = brushEdge(-140, reach + 14, -14, n * 3 + 1, { amp: 3 });
    P.detail(poly(at([[-150, -92], ...e.filter(([, y]) => y < -15), ...low.slice().reverse(), [-150, -14]])), lin(0, -80, 0, -10, [[0, D(C[1])], [1, D(C[2])]]), { clip: hull });
  }
  for (const y of [-50, -38, -26, -14]) P.stroke(cr(at([[-130, y - 8], [0, y + 5], [134, y - 10]]), false, 8), rgba(T[3], 0.35), 1.2, { clip: hull });
  P.stroke(cr(at([[-129, -71], [-96, -67], [-84, -47.4], [60, -43.4], [78, -55], [124, -67], [137, -77]]), false, 4), D('#ffeecc'), 3, { clip: hull });
  for (let k = 0; k < 4; k++) P.detail(soft((-116 + k * 12) * f - 3.4, -60, 7, 8, 2), D('#ffe6a0'));
  for (let k = 0; k < 4; k++) P.detail(soft((-52 + k * 32) * f - 4, -34, 8, 7, 1.6), T[2], { clip: hull });
  P.detail(rect(-150, -26, 300, 32), lin(0, -26, 0, 5, [[0, rgba(HAZE, 0)], [1, rgba('#ffe0d4', 0.5)]]), { clip: hull });
}, { lw: 0 });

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
    for (let k = 0; k < 6; k++) {
      const v = (time * 0.05 + k / 6) % 1;
      ctx.fillStyle = `rgba(255,246,246,${0.6 * Math.min(1, v * 6) * (1 - v)})`;
      ctx.beginPath();
      ctx.arc(cx + Math.sin(v * 5 + k) * 0.8 * v + 22 * wind * v, cy - v * 40, 1 + v * 2.4, 0, TAU);
      ctx.fill();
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
  {
    // two rowers, and the ship they're towing home. They have been at it since Tuesday
    const x = ((time * 2.2 + 200) % (fw + 260)) - 130 - cam.x * F[2];
    const y = HZ + 25 + rise * 0.03;
    if (x > -160 && x < width + 120) {
      const pull = Math.sin(time * 1.5);
      const bx = x + 78 + pull * 1.2;
      flip(farship(7), x, y + 1, 0.36);
      put(farship(7), x, y);
      ctx.strokeStyle = rgba(TAR[1], 0.6);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x + 36, y - 12);
      ctx.quadraticCurveTo(x + 56, y - 4 + 3 * Math.max(0, -pull), bx - 7, y - 1);
      ctx.stroke();
      put(towboat(), bx, y + 1);
      ctx.strokeStyle = rgba(TAR[2], 0.7);
      ctx.lineWidth = 1;
      for (const q of [-3, 2]) {
        ctx.beginPath();
        ctx.moveTo(bx + q, y - 2);
        ctx.lineTo(bx + q - 5 * Math.cos(time * 1.5 + 0.6), y + 2 - 1.6 * Math.max(0, Math.sin(time * 1.5 + 0.6)));
        ctx.stroke();
      }
    }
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
    if (x < -160 || x > width + 160) continue;
    const pc = moored(i % 6);
    flip(pc, x, my0 + 3, 0.2, -0.8);
    // each rocks on her own rope, slow and a little (more once there's a breeze)
    rock(ctx, x, my0, i, time, wind, () => {
      put(pc, x, my0);
      if (i % 4 === 1) painter(ctx, x + (i % 2 ? -1 : 1) * 66, my0 - 46, time + i);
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
        for (let k = 0; k < 4; k++) glow(ctx, x + (-116 + k * 12) * (i % 6 % 2 ? -1 : 1), my0 - 56, 9, '#ffcc70', 0.9 * night);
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
// somebody on a plank, painting: one long stroke, a look at it, another
function painter(ctx, x, y, time) {
  const u = (time * 0.35) % 1;
  const a = u < 0.7 ? Math.sin((u / 0.7) * TAU * 2) * 0.7 : 0.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.strokeStyle = haze(TAR[1], 0.2);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-9, -8);
  ctx.lineTo(-9, 14);
  ctx.moveTo(9, -8);
  ctx.lineTo(9, 14);
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-11, 14);
  ctx.lineTo(11, 14);
  ctx.stroke();
  ctx.fillStyle = haze('#5878b8', 0.24);
  ctx.beginPath();
  ctx.ellipse(-2, 9, 3.4, 4.6, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = haze('#f0b898', 0.2);
  ctx.beginPath();
  ctx.arc(-2 + (u > 0.7 ? -0.8 : 0), 2, 2.6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = haze('#f05c64', 0.2);
  ctx.beginPath();
  ctx.arc(-2 + (u > 0.7 ? -0.8 : 0), 1.2, 2.8, Math.PI, TAU);
  ctx.fill();
  ctx.strokeStyle = haze('#f0b898', 0.2);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.lineTo(6, 5 + a * 4);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(6, 5 + a * 4);
  ctx.lineTo(8.6, 3.6 + a * 4);
  ctx.stroke();
  ctx.restore();
}
