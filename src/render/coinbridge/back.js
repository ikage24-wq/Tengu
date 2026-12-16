// Behind Coinbridge: the gorge at that hour of the afternoon when everything in it is worth more. Pale hills with falls
// coming off them, the far bank's cliffs joined up by small bridges that did get finished, the river with its barges, and at
// the east end, across the gap, the half of this bridge that somebody else built to meet it.
// Layers and how much each moves with you: layout.js BACK. `rise` is how far the camera has climbed from the street.
import { TAU, piece, poly, ell, cr, lin, rad, rgba, mixHex, lerp, clamp, ribbon } from '../bossart/kit.js';
import { STONE, COPPER, PATINA, GOLD, WOOD, PLASTER, hash, rect, soft, smooth, both, glow } from './paint.js';
import { BACK } from './layout.js';
import { phase } from '../phase.js';

const F = BACK.map((b) => b.f);
const VIEW = 640;
const HAZE = '#f4e2b4';
const haze = (c, k) => mixHex(c, HAZE, k);
const span = (L, f) => Math.ceil(L.WIDTH * f + VIEW + 40);

// ---------- the sky ----------
const sky = (w, h) => piece(`cb:sky:${w}:${h}:far`, [0, 0, w, h], (P) => {
  P.detail(rect(0, 0, w, h), lin(0, 0, 0, h * 0.62, [[0, '#4aa2b0'], [0.34, '#8cc8be'], [0.62, '#d8e4b8'], [0.82, '#ffe6a4'], [1, '#ffd48c']]));
}, { lw: 0 });
const SUN = { u: 0.3, up: 46, r: 19 };
const sun = () => piece('cb:sun:far', [-130, -130, 130, 130], (P) => {
  P.detail(ell(0, 0, 128, 128), rad(0, 0, 128, [[0, rgba('#fff4b8', 0.85)], [0.3, rgba('#ffe08c', 0.36)], [1, rgba('#ffd880', 0)]]));
  P.detail(ell(0, 0, SUN.r, SUN.r), rad(-5, -5, SUN.r * 1.4, [[0, '#ffffff'], [0.6, '#fff6c4'], [1, '#ffe08c']]));
}, { lw: 0 });
// a cloud: heaped up, flat underneath, its sunward edge gilded
const cloud = (n) => piece(`cb:cloud:${n}:far`, [-90, -46, 90, 14], (P) => {
  const w = 46 + 34 * hash(n * 2.1);
  const p = [];
  const m = 5 + (n % 3);
  for (let k = 0; k <= m; k++) {
    const u = k / m;
    p.push([lerp(-w, w, u), -8 - 26 * Math.sin(Math.PI * clamp(u * 0.94 + 0.03, 0, 1)) * (0.55 + 0.6 * hash(n * 3 + k)) - (k % 2 ? 6 : 0)]);
  }
  const s = smooth([[-w - 8, 2], ...p, [w + 8, 2], [w * 0.4, 7], [-w * 0.5, 6]], 6);
  P.detail(s, lin(0, -36, 0, 8, [[0, '#fffdf0'], [0.5, '#fff0cc'], [1, '#f4c8a8']]));
  for (let k = 0; k < m; k++) P.detail(ell(p[k][0] + 8, p[k][1] + 11, 13, 7), rgba('#ffffff', 0.5), { clip: s, blur: 1.5 });
  P.detail(rect(-w - 10, -2, w * 2 + 20, 12), rgba('#e8a898', 0.28), { clip: s });
}, { lw: 0 });

// ---------- the hills ----------
const ridge = (u, k) => 44 + 26 * Math.sin(u * 7 + k * 2) + 14 * Math.sin(u * 17 + k * 5) + 6 * Math.sin(u * 41 + k);
const FALLS = [0.16, 0.47, 0.8];
const hills = (w) => piece(`cb:hills:${w}:far`, [-4, -130, w + 4, 40], (P) => {
  for (let k = 0; k < 3; k++) {
    const top = [];
    for (let x = 0; x <= w; x += 7) top.push([x, 22 * k - 30 - ridge(x / w, k) * (1 - k * 0.2)]);
    const c = [['#a8ccc0', '#cfdcb8'], ['#98bca8', '#d0d4a4'], ['#b0bc88', '#e4cf94']][k];
    const s = poly([[0, 40], ...top, [w, 40]]);
    P.detail(s, lin(0, -100 + 22 * k, 0, 20, [[0, haze(c[0], 0.22 - k * 0.07)], [1, haze(c[1], 0.4 - k * 0.1)]]));
    // light down one side of each fold
    for (let j = 0; j < 26; j++) {
      const u = hash(j * 1.7 + k * 9);
      const y = 22 * k - 30 - ridge(u, k) * (1 - k * 0.2);
      P.detail(poly([[u * w, y], [u * w + 18, y + 40], [u * w - 4, y + 46], [u * w - 8, y + 18]]), rgba(j % 2 ? '#fff0c0' : '#5c9490', 0.16), { clip: s });
    }
  }
  for (const u of FALLS) {
    const x = u * w;
    P.detail(poly([[x - 9, -60], [x + 9, -62], [x + 12, 14], [x - 12, 14]]), haze('#7c9c88', 0.2));
    P.detail(poly([[x - 4, -60], [x + 4, -61], [x + 6, 14], [x - 6, 14]]), '#f4fffa');
  }
}, { lw: 0 });

// ---------- the far bank ----------
// One stretch of it, `STEP` wide: a block of cliff with a street of roofs on top, then a small bridge to the next. (0, 0)
// the water's edge
const STEP = 310;
const CLIFF = 168;
const bank = (n) => piece(`cb:farbank:${n}:mid`, [-26, -150, STEP + 8, 12], (P) => {
  const k = 0.34;
  const D = (c, q = k) => haze(c, q);
  const h = 62 + 16 * hash(n * 2.3);
  const S = STONE.map((c) => D(c));
  // the small bridge, finished long ago: three arches, or two
  const a = 2 + (n % 2);
  const y0 = -h + 5;
  const deck = poly([[CLIFF - 8, y0], [STEP + 8, y0], [STEP + 8, 8], [CLIFF - 8, 8]]);
  P.detail(deck, lin(0, y0, 0, 4, [[0, S[1]], [1, D(STONE[2])]]));
  const W = (STEP - CLIFF) / a;
  for (let j = 0; j < a; j++) {
    const c = CLIFF + W * (j + 0.5);
    const r = W * 0.39;
    const o = new Path2D();
    o.moveTo(c - r, 14);
    o.lineTo(c - r, y0 + 11 + r);
    o.arc(c, y0 + 11 + r, r, Math.PI, 0);
    o.lineTo(c + r, 14);
    o.closePath();
    P.detail(o, '#000000', { comp: 'destination-out' });
    P.items.push({ path: o, line: false, strokeOnly: rgba(STONE[3], 0.45), slw: 1.5 });
  }
  P.stroke([[CLIFF - 6, y0], [STEP + 6, y0]], S[0], 2.4);
  for (let x = CLIFF + 6; x < STEP; x += 9) P.stroke([[x, y0 - 5], [x, y0]], S[2], 1.4);
  P.stroke([[CLIFF - 2, y0 - 5], [STEP + 2, y0 - 5]], S[1], 1.6);
  // the cliff
  const top = [];
  for (let x = -5; x <= CLIFF; x += 14) top.push([x, -h + 3 * Math.sin(x * 0.2 + n)]);
  const c = poly([[-24, 10], [-19, -h * 0.3], [-11, -h * 0.42], [-13, -h * 0.74], ...top, [CLIFF, -h], [CLIFF + 4, -h * 0.5], [CLIFF - 2, 10]]);
  P.detail(c, lin(0, -h, 0, 6, [[0, D('#f0cf94')], [0.6, D('#cfa07c')], [1, D('#8c9c8c', 0.2)]]));
  for (let j = 0; j < 12; j++) {
    const x = CLIFF * hash(j * 1.9 + n);
    const y = -h * (0.1 + 0.8 * hash(j * 2.7 + n));
    P.detail(poly([[x, y], [x + 14, y - 3], [x + 16, y + 20], [x + 3, y + 24]]), rgba(j % 2 ? STONE[0] : STONE[3], 0.2), { clip: c });
  }
  for (let j = 0; j < 5; j++) P.detail(ell(8 + j * 37 + 8 * hash(j + n), -h + 2, 15, 6), D(['#9cc488', '#84b48c'][j % 2], 0.26));
  // roofs along it, and whatever this town is proud of
  for (let j = 0; j < 8; j++) {
    const x = 10 + j * 20 + 5 * hash(j * 3 + n);
    const bw = 13 + 6 * hash(j + n * 2);
    const bh = 12 + 18 * hash(j * 2.2 + n);
    P.detail(rect(x - bw / 2, -h - bh, bw, bh + 4), D([PLASTER.rose[1], PLASTER.cream[1], PLASTER.butter[1], PLASTER.teal[1]][(j + n) % 4], 0.3));
    P.detail(rect(x + bw * 0.14, -h - bh, bw * 0.36, bh + 4), rgba(STONE[3], 0.14));
    P.detail(poly([[x - bw / 2 - 2, -h - bh + 1], [x - bw * 0.1, -h - bh - 8], [x + bw / 2 + 2, -h - bh + 1]]), D(j % 3 ? COPPER[1] : PATINA[2], 0.3));
    P.detail(rect(x - 2, -h - bh + 5, 3, 4), D('#7c5468', 0.2));
  }
  if (n % 3 === 1) {
    P.detail(rect(74, -h - 56, 13, 58), D(STONE[1], 0.3));
    P.detail(smooth([[71, -h - 56], [74, -h - 67], [80.5, -h - 72], [87, -h - 67], [90, -h - 56]], 4), D(PATINA[2], 0.24));
    P.detail(ell(80.5, -h - 46, 4, 4), D(GOLD[1], 0.2));
  }
  P.detail(rect(-26, -16, STEP + 38, 26), lin(0, -16, 0, 8, [[0, rgba('#fff2cc', 0)], [1, rgba('#fff2cc', 0.55)]]), { clip: c });
}, { lw: 0 });

// ---------- the river ----------
const river = (w, h) => piece(`cb:river:${w}:${h}:far`, [0, -1, w, h], (P) => {
  P.detail(rect(0, -1, w, h + 2), lin(0, 0, 0, h, [[0, '#ffeebc'], [0.05, '#e4e4b4'], [0.16, '#a4d0b8'], [0.36, '#62b0ac'], [0.7, '#36848e'], [1, '#2a6a7c']]));
  for (let k = 0; k < 60; k++) {
    const u = hash(k * 2.3) ** 1.5;
    const y = 3 + u * (h - 8);
    const l = (16 + 80 * hash(k)) * (0.4 + u * 1.7);
    P.detail(poly(ribbon([[w * hash(k * 3.1) - l / 2, y], [w * hash(k * 3.1) + l / 2, y + 0.4]], (q) => (0.7 + 3 * u) * Math.sin(Math.PI * Math.min(1, q + 0.02)), { n: 6 })), rgba(k % 3 ? '#fff8d8' : '#1e6478', k % 3 ? 0.22 : 0.12));
  }
}, { lw: 0 });
// a river barge: a long low hull, one square sail with a trader's mark, things under a cloth
const barge = (n) => piece(`cb:barge:${n}:far`, [-52, -64, 52, 8], (P) => {
  const c = [PLASTER.cream[1], '#f0a488', '#f8dc98', '#a8d8c8'][n % 4];
  P.detail(rect(-3, -56, 2.6, 50), haze(WOOD[2], 0.16));
  P.detail(smooth([[-22, -54], [0, -52], [20, -54], [23, -36], [18, -18], [0, -15], [-19, -18], [-24, -36]], 4), lin(-22, 0, 22, 0, [[0, haze('#ffffff', 0.1)], [0.5, haze(c, 0.16)], [1, haze(mixHex(c, '#a06c70', 0.4), 0.16)]]));
  P.detail(ell(0, -35, 8, 8), haze(['#d0685c', '#fff4d8', '#b8604c', '#fff4d8'][n % 4], 0.14));
  P.detail(ell(0, -35, 4.6, 4.6), haze(c, 0.1));
  P.stroke([[-25, -54], [23, -54]], haze(WOOD[2], 0.16), 2);
  P.detail(smooth([[6, -8], [10, -16], [22, -18], [34, -14], [36, -8]], 4), haze('#b0785c', 0.2));
  P.detail(smooth([[-44, -12], [-30, -8], [30, -8], [46, -13], [40, 2], [30, 4], [-32, 4], [-40, 1]], 4), lin(0, -12, 0, 4, [[0, haze(WOOD[1], 0.14)], [1, haze(WOOD[3], 0.14)]]));
  P.stroke(cr([[-43, -10], [-30, -6.4], [30, -6.4], [45, -11]], false, 4), haze(GOLD[1], 0.12), 1.7);
}, { lw: 0 });

// ---------- the other half ----------
// (0, 0) the water under its ragged west end; the rest of it goes off to the east
const OTHER = { w: 680, h: 150 };
const other = () => piece('cb:other:mid', [-30, -OTHER.h - 96, OTHER.w, 16], (P) => {
  const D = (c, q = 0.3) => haze(c, q);
  const H = OTHER.h;
  const s = new Path2D();
  // their half is the same idea in a paler stone: pointed arches, where this side has round ones
  const teeth = [];
  for (let y = -H, k = 0; y < 14; y += 14, k++) teeth.push([k % 2 ? -8 : 2, y], [k % 2 ? -8 : 2, y + 14]);
  s.addPath(poly([[-14, -H], [OTHER.w, -H], [OTHER.w, 14], ...teeth.reverse()]));
  P.detail(s, lin(0, -H, 0, 8, [[0, D('#e4dcd0')], [0.6, D('#b8b0b4')], [1, D('#7c9c9c', 0.14)]]));
  for (let y = -H + 13; y < 6; y += 12) P.stroke([[-10, y], [OTHER.w, y]], rgba('#6c6478', 0.16), 1.1, { clip: s });
  for (let j = 0; j < 5; j++) {
    const c = 78 + j * 118;
    const r = 43;
    const o = new Path2D();
    o.moveTo(c - r, 20);
    o.lineTo(c - r, -H + 74);
    o.quadraticCurveTo(c - r * 0.8, -H + 34, c, -H + 22);
    o.quadraticCurveTo(c + r * 0.8, -H + 34, c + r, -H + 74);
    o.lineTo(c + r, 20);
    o.closePath();
    P.detail(o, '#000000', { comp: 'destination-out' });
    P.items.push({ path: o, line: false, strokeOnly: rgba('#6c6478', 0.4), slw: 2 });
  }
  P.stroke([[-16, -H + 0.6], [OTHER.w, -H + 0.6]], D('#ffffff', 0.2), 3);
  P.stroke([[-12, -H + 7], [OTHER.w, -H + 7]], rgba('#6c6478', 0.3), 1.6);
  // slate roofs, thin houses, a tower with its own idea of a top
  for (let j = 0; j < 18; j++) {
    const x = 66 + j * 33;
    const bh = 26 + 26 * hash(j * 2.9);
    P.detail(rect(x - 12, -H - bh, 24, bh + 1), D(['#e4e0ec', '#d4e0e8', '#f0e0d8'][j % 3], 0.3));
    P.detail(poly([[x - 14, -H - bh + 1], [x, -H - bh - 22], [x + 14, -H - bh + 1]]), D(['#7c84b0', '#8c7ca8'][j % 2], 0.3));
    P.detail(soft(x - 3, -H - bh * 0.6, 6, 8, 2), D('#8c6c80', 0.2));
  }
  // their own notice, facing this way. Nobody here has ever been able to read it
  P.stroke([[8, -H], [8, -H - 20]], D('#8c7480'), 2);
  P.stroke([[26, -H], [26, -H - 20]], D('#8c7480'), 2);
  P.detail(soft(3, -H - 33, 29, 16, 1), D('#fff8ec', 0.1));
  for (const y of [-27, -22]) P.stroke([[7, -H + y], [27, -H + y + 1]], D('#a07080', 0.1), 1.7);
  // the lamp on the edge
  P.stroke([[-8, -H], [-8, -H - 26]], D('#6c6478', 0.2), 2);
  P.detail(ell(-8, -H - 29, 3.6, 4.4), D('#fff0b0', 0.1));
}, { lw: 0 });

const STARS = Array.from({ length: 80 }, (_, k) => [hash(k * 1.3), hash(k * 2.7) ** 1.3, 0.6 + 0.9 * hash(k * 5.9), hash(k * 7.1) * 9]);
const GLINT = Array.from({ length: 40 }, (_, k) => [hash(k * 3.3), hash(k * 1.9 + 2), hash(k * 4.7)]);

export function drawFar(ctx, cam, width, height, time, map, L, wind = 0) {
  const night = map.night ?? 0;
  const street = L.DECK?.y ?? L.TERRAIN[0][1];
  const rise = street - height * 0.62 - cam.y;
  const yOf = (base, f) => base + rise * f;
  const put = (pc, x, y, sx = 1, sy = sx) => {
    ctx.save();
    ctx.translate(x, y);
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    both(ctx, pc);
    ctx.restore();
  };
  const W = Math.ceil(width);
  const H = Math.ceil(height);
  const HZ = yOf(height * 0.48, F[2]); // the far water's edge
  put(sky(W, H), 0, 0);
  const sx = width * SUN.u - cam.x * F[0];
  const sy = yOf(height * 0.48, F[1]) - 84 - SUN.up;
  if (night < 0.98) {
    ctx.save();
    ctx.globalAlpha *= 1 - night;
    put(sun(), sx, sy);
    ctx.restore();
  }
  if (night > 0.01) {
    ctx.fillStyle = `rgba(22,24,86,${0.72 * night})`;
    ctx.fillRect(0, 0, width, height);
    for (const [u, v, r, p] of STARS) {
      ctx.fillStyle = `rgba(255,250,226,${night * (0.45 + 0.5 * (0.5 + 0.5 * Math.sin(time * 1.1 + p)))})`;
      ctx.beginPath();
      ctx.arc(u * width, v * (HZ - 70), r, 0, TAU);
      ctx.fill();
    }
    const mx = width * 0.74;
    const my = Math.max(36, HZ - 138);
    glow(ctx, mx, my, 64, '#c8d4ff', 0.6 * night);
    ctx.fillStyle = `rgba(255,252,236,${night})`;
    ctx.beginPath();
    ctx.arc(mx, my, 16, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(206,208,236,${0.9 * night})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(mx, my, 12.6, 0, TAU);
    ctx.stroke();
    map.skyLights = [{ x: mx, y: my, r: 16, hole: 1.15, glow: false }];
  } else map.skyLights = null;
  // clouds: hardly moving, till the wind is back
  const drift = phase(map, 'coinbridge:clouds', time, 1.1 + 7 * wind);
  for (let k = 0; k < 8; k++) {
    const s = 0.55 + 0.5 * hash(k * 3.1);
    const l = width + 260;
    const x = (((k * 167 + drift * s - cam.x * F[0] * (1 + s)) % l) + l) % l - 130;
    ctx.save();
    ctx.globalAlpha *= 1 - 0.72 * night;
    put(cloud(k), x, 34 + 78 * hash(k * 1.9) + rise * F[0], s);
    ctx.restore();
  }
  // the hills and their falls
  const hw = span(L, F[1]);
  const hy = yOf(height * 0.48, F[1]) - 4;
  const hx = -cam.x * F[1];
  put(hills(hw), hx, hy);
  for (const u of FALLS) {
    const x = hx + u * hw;
    if (x < -20 || x > width + 20) continue;
    ctx.fillStyle = 'rgba(140,200,196,0.75)';
    for (let k = 0; k < 7; k++) {
      const v = (time * 0.5 + k / 7) % 1;
      ctx.fillRect(x - 4 + ((k * 2.3) % 8), hy - 58 + v * 64, 1, 8);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let k = 0; k < 4; k++) {
      const v = (time * 0.4 + k / 4) % 1;
      ctx.beginPath();
      ctx.arc(x + (k - 1.5) * 5, hy + 12 - v * 8, 2 + 4 * v, 0, TAU);
      ctx.fill();
    }
  }
  if (night > 0.01) {
    const g = ctx.createLinearGradient(0, hy - 150, 0, hy - 40);
    g.addColorStop(0, 'rgba(24,28,92,0)');
    g.addColorStop(1, `rgba(24,28,92,${0.5 * night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, hy - 150, width, height);
  }
  // the river first, then the bank's foot on it
  put(river(W, Math.max(H, 360) + 300), 0, HZ - 1);
  const bx = -cam.x * F[2];
  const n = Math.ceil(span(L, F[2]) / STEP) + 1;
  for (let k = 0; k < n; k++) {
    const x = bx + k * STEP - 60;
    if (x < -STEP - 10 || x > width + 10) continue;
    // itself upside down in the water
    ctx.save();
    ctx.globalAlpha *= 0.3;
    put(bank(k % 5), x, HZ + 1, 1, -0.55);
    ctx.restore();
    put(bank(k % 5), x, HZ);
    // a cart crossing, a wheel turning in the last arch
    const h = 62 + 16 * hash((k % 5) * 2.3);
    const u = (time * 0.05 + hash(k * 3.7)) % 1;
    const cx = x + lerp(CLIFF - 4, STEP + 4, k % 2 ? u : 1 - u);
    ctx.fillStyle = haze('#a8584c', 0.2);
    ctx.fillRect(cx - 5, HZ - h - 3, 10, 5);
    ctx.fillStyle = haze('#fff0d0', 0.1);
    ctx.beginPath();
    ctx.ellipse(cx, HZ - h - 3, 5, 4.4, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = haze('#5c3c4c', 0.2);
    for (const q of [-3, 3]) {
      ctx.beginPath();
      ctx.arc(cx + q, HZ - h + 3, 1.7, 0, TAU);
      ctx.fill();
    }
    const [wx, wy] = [x + CLIFF + 1, HZ - 10];
    const a = time * 0.7 + k;
    ctx.strokeStyle = haze('#7c5448', 0.2);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(wx, wy, 13, 0, TAU);
    for (let j = 0; j < 8; j++) {
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + Math.cos(a + (j / 8) * TAU) * 15, wy + Math.sin(a + (j / 8) * TAU) * 15);
    }
    ctx.stroke();
  }
  // the sun's road across the water
  const gx = lerp(sx, width * 0.74, night);
  for (const [a, b, c] of GLINT) {
    const y = HZ + 3 + b * b * 150;
    const k = Math.abs(Math.sin(time * (0.5 + a) + c * 20));
    ctx.fillStyle = `rgba(255,${night > 0.5 ? 250 : 246},${night > 0.5 ? 240 : 196},${0.7 * (0.25 + 0.75 * k) * (1 - b * 0.5)})`;
    ctx.beginPath();
    ctx.ellipse(gx + (a - 0.5) * (20 + 120 * b), y, (5 + 20 * c) * (0.5 + b) * (0.6 + 0.4 * k), 0.7 + 1.5 * b, 0, 0, TAU);
    ctx.fill();
  }
  // barges, each at its own pace; faster with the wind behind them
  const rw = span(L, F[3]);
  const go = phase(map, 'coinbridge:barges', time, 5 + 9 * wind);
  const lit = [];
  for (let k = 0; k < 7; k++) {
    const way = k % 2 ? -1 : 1;
    const l = rw + 160;
    const d = (k % 3) / 3;
    const x = ((((k * l) / 7 + way * go * (0.7 + d) ) % l) + l) % l - 80 - cam.x * F[3];
    if (x < -70 || x > width + 70) continue;
    const y = HZ + 16 + 26 * d + rise * (F[3] - F[2]) * (0.3 + d);
    const s = 0.62 + 0.42 * d;
    const bob = Math.sin(time * 0.8 + k * 2) * 0.8;
    ctx.save();
    ctx.globalAlpha *= 0.3;
    put(barge(k), x, y + 4 - bob * 0.5, s * way, -s * 0.6);
    ctx.restore();
    put(barge(k), x, y + bob, s * way, s);
    lit.push([x + way * 40 * s, y - 14 * s + bob, s]);
    ctx.strokeStyle = 'rgba(255,255,240,0.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - way * 44 * s, y + 4);
    ctx.lineTo(x - way * (66 + 6 * Math.sin(time + k)) * s, y + 6);
    ctx.stroke();
  }
  // the other half, off past the end of this one (the moon goes behind it: nothing shines through its towers)
  const ox = L.ENDX * F[4] + width * 0.16 + 4 - cam.x * F[4];
  const oy = yOf(height * 0.48 + 92, F[4]);
  const at = ox;
  if (map.skyLights?.[0]?.x > at + 60 && map.skyLights[0].y > oy - 96) map.skyLights = null;
  if (at < width + 40) {
    ctx.save();
    ctx.globalAlpha *= 0.3;
    put(other(), at, oy + 2, 1, -0.5);
    ctx.restore();
    put(other(), at, oy);
  }
  // the near water: long ripples sliding down the river, longer and brighter the nearer they are
  const slide = phase(map, 'coinbridge:ripples', time, 9 + 16 * wind);
  ctx.lineCap = 'round';
  for (let r = 0; r < 12; r++) {
    const y = HZ + 78 + r * 17 + rise * (0.5 - F[2]) * (0.5 + r * 0.05);
    if (y > height + 4) break;
    const gap = 118 + (r * 37) % 60;
    const f = 0.42 + r * 0.012;
    for (let k = -1; k < width / gap + 2; k++) {
      const x = k * gap + ((((slide * (0.7 + r * 0.06) * (r % 2 ? 1 : 0.6) + r * 71 - cam.x * f) % gap) + gap) % gap);
      const u = 0.5 + 0.5 * Math.sin(time * 0.9 + r * 2.1 + k * 1.7);
      const l = (16 + r * 2.4) * (0.5 + 0.5 * u);
      ctx.strokeStyle = `rgba(${night > 0.5 ? '170,190,255' : '244,255,236'},${(0.16 + 0.34 * u) * (1 + 0.5 * night)})`;
      ctx.lineWidth = 1.3 + r * 0.07;
      ctx.beginPath();
      ctx.moveTo(x - l, y);
      ctx.quadraticCurveTo(x, y + 1.6 + 1.8 * u, x + l, y);
      ctx.stroke();
    }
  }
  // two or three barges near enough to go under the arches
  for (let k = 0; k < 4; k++) {
    const way = k % 2 ? 1 : -1;
    const f = 0.5;
    const l = L.WIDTH * f + VIEW + 260;
    const x = ((((k * l) / 4 + 120 + way * go * 1.9) % l) + l) % l - 130 - cam.x * f;
    if (x < -90 || x > width + 90) continue;
    const y = HZ + 168 + 14 * (k % 2) + rise * (f - F[2]);
    const bob = Math.sin(time * 0.9 + k * 3) * 1.1;
    ctx.save();
    ctx.globalAlpha *= 0.28;
    put(barge(k + 1), x, y + 8, 1.25 * way, -0.6);
    ctx.restore();
    put(barge(k + 1), x, y + bob, 1.25 * way, 1.25);
    lit.push([x + way * 50, y - 18 + bob, 1.25]);
    ctx.strokeStyle = 'rgba(240,255,244,0.7)';
    ctx.lineWidth = 1.6;
    for (const q of [0, 1]) {
      ctx.beginPath();
      ctx.moveTo(x - way * (50 + q * 16), y + 6 + q * 3);
      ctx.lineTo(x - way * (86 + q * 22 + 6 * Math.sin(time + k)), y + 9 + q * 5);
      ctx.stroke();
    }
  }
  // mist lying on the water, sliding about
  for (let k = 0; k < 6; k++) {
    const l = width + 400;
    const x = (((k * 190 + time * (3 + k) * (1 + wind) - cam.x * 0.28) % l) + l) % l - 200;
    const y = HZ + 22 + k * 17 + rise * 0.06;
    ctx.globalAlpha = 0.2 * (0.7 + 0.3 * Math.sin(time * 0.3 + k));
    glow(ctx, x, y, 150, '#fff8e0', 1, 11);
    ctx.globalAlpha = 1;
  }
  if (night > 0.01) {
    const g = ctx.createLinearGradient(0, HZ - 120, 0, HZ - 20);
    g.addColorStop(0, 'rgba(22,24,86,0)');
    g.addColorStop(1, `rgba(22,24,86,${0.5 * night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';
    // a lamp at every bow, and its long wobbling twin in the water
    for (const [x, y, s] of lit) {
      glow(ctx, x, y, 20 * s, '#f0a850', 0.95 * night);
      glow(ctx, x, y, 7 * s, '#fff0c0', night);
      glow(ctx, x + Math.sin(time * 1.6 + x * 0.1), y + 34 * s, 7 * s, '#e09040', 0.5 * night, 18 * s);
    }
    for (let k = 0; k < n; k++) {
      const x = bx + k * STEP - 60;
      if (x < -STEP - 10 || x > width + 10) continue;
      const q = k % 5;
      const h = 62 + 16 * hash(q * 2.3);
      for (let j = 0; j < 8; j++) if (hash(j * 5 + k) > 0.3) {
        const wx = x + 10 + j * 20 + 5 * hash(j * 3 + q);
        const bh = 12 + 18 * hash(j * 2.2 + q);
        glow(ctx, wx, HZ - h - bh + 7, 8, '#ffb850', 0.85 * night);
        glow(ctx, wx, HZ + (h + bh) * 0.5, 7, '#e09040', 0.3 * night, 12);
      }
      for (let j = 0; j < 4; j++) glow(ctx, x + CLIFF + 12 + j * 38, HZ - h - 3, 8, '#ffe090', 0.8 * night);
    }
    if (at < width + 40) {
      for (let j = 0; j < 18; j++) glow(ctx, at + 66 + j * 33, oy - OTHER.h - 15, 9, '#a8c0ff', 0.6 * night);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // its one lamp: two blinks, a wait. Two blinks, a wait
  if (at < width + 40) {
    const q = time % 5;
    const on = Math.max(0, Math.sin(clamp(q, 0, 0.6) / 0.6 * Math.PI)) + Math.max(0, Math.sin(clamp(q - 0.8, 0, 0.6) / 0.6 * Math.PI));
    glow(ctx, at - 8, oy - OTHER.h - 29, 15 + 10 * on, '#fff0a0', 0.2 + 0.8 * on);
  }
}
