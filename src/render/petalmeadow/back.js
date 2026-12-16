// What stands behind Petal Meadow: no hills, no houses, no sea. You're as small as a bee, so all you see is more
// flowers, taller and taller into a golden mist, and the late sun coming through their petals.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon } from '../bossart/kit.js';
import { hash, both, glow } from './paint.js';
import { BACK } from './layout.js';

// one far flower: a stem and a head in two or three soft tones, lit from behind; `c` [light, body, shade, stem]
function far(P, x, base, h, r, kind, c, lean) {
  const tx = x + lean;
  const ty = base - h;
  const st = poly(ribbon([[x, base + 10], [x + lean * 0.1, base - h * 0.5], [tx, ty]], (u) => r * 0.2 * (1 - u * 0.5) + 2, { n: 8 }));
  P.detail(st, lin(x - r * 0.2, 0, x + r * 0.2, 0, [[0, c[3]], [1, mixHex(c[3], c[2], 0.5)]]));
  // a leaf or two off it
  for (const [u, s] of [[0.3, 1], [0.48, -1]]) {
    const ly = base - h * u;
    const l = r * (1.5 - u);
    P.detail(poly(cr([[x + lean * u * 0.4, ly + 4], [x + s * l * 0.5, ly - l * 0.42], [x + s * l, ly - l * 0.34], [x + s * l * 1.2, ly - l * 0.1], [x + s * l * 0.6, ly - l * 0.04]], true, 6)), lin(0, ly - l * 0.4, 0, ly, [[0, mixHex(c[3], c[0], 0.6)], [1, c[3]]]));
  }
  const pet = (a, l, w, t) => {
    const [cx, sy] = [Math.cos(a), Math.sin(a)];
    const q = (u, v) => [tx + cx * u * l - sy * v * w, ty + sy * u * l + cx * v * w];
    P.detail(poly(cr([q(0, -0.12), q(0.5, -0.5), q(0.92, -0.3), q(1, 0), q(0.92, 0.3), q(0.5, 0.5), q(0, 0.12)], true, 5)), rad(tx, ty, l, [[0, mixHex(c[2], c[1], t)], [0.6, c[1]], [1, c[0]]]));
  };
  if (kind === 'daisy') {
    for (let k = 0; k < 13; k++) pet((k / 13) * TAU + 0.2, r * (1 - 0.2 * Math.max(0, -Math.sin((k / 13) * TAU + 0.2))), r * 0.42, 0.3 + 0.4 * (k % 2));
    P.detail(ell(tx, ty, r * 0.34, r * 0.3), rad(tx, ty - r * 0.1, r * 0.4, [[0, c[0]], [1, mixHex(c[1], c[2], 0.5)]]));
  } else if (kind === 'cup') {
    for (const [a, t] of [[-2.35, 0.1], [-0.8, 0.1], [-1.57, 0.4]]) pet(a, r * 1.25, r * 1.05, t);
    for (const s of [-1, 1]) P.detail(poly(cr([[tx, ty + r * 0.3], [tx + s * r * 0.7, ty + r * 0.08], [tx + s * r * 1.05, ty - r * 0.6], [tx + s * r * 0.5, ty - r * 0.46], [tx, ty - r * 0.5], [tx - s * r * 0.2, ty - r * 0.1]], true, 6)), lin(0, ty - r * 0.6, 0, ty + r * 0.3, [[0, c[0]], [0.4, c[1]], [1, c[2]]]));
  } else if (kind === 'bud') {
    // still shut: its petals wrapped round each other, broad at the foot, coming together at the tip
    for (const [s0, t] of [[-1, 0.35], [1, 0.2], [0, 0]]) {
      const q = poly(cr([[tx + s0 * r * 0.2, ty + r * 0.2], [tx + (s0 - 0.8) * r * 0.36, ty + r * 0.02], [tx + (s0 - 0.8) * r * 0.56, ty - r * 0.66], [tx + (s0 - 0.8) * r * 0.4, ty - r * 1.3], [tx + s0 * r * 0.2, ty - r * (1.85 - 0.14 * Math.abs(s0))], [tx + (s0 + 0.8) * r * 0.4, ty - r * 1.3], [tx + (s0 + 0.8) * r * 0.56, ty - r * 0.66], [tx + (s0 + 0.8) * r * 0.36, ty + r * 0.02]], true, 7));
      P.detail(q, lin(0, ty - r * 1.8, 0, ty + r * 0.2, [[0, mixHex(c[0], c[1], t)], [0.6, mixHex(c[1], c[2], t)], [1, mixHex(c[2], c[3], 0.3)]]));
    }
  } else {
    // a wide head of tiny flowers on spokes
    for (let k = 0; k < 15; k++) {
      const a = -Math.PI + ((k + 0.5) / 15) * Math.PI;
      const ex = tx + Math.cos(a) * r * 1.2;
      const ey = ty - r * 0.5 + Math.sin(a) * r * 0.42;
      P.stroke(cr([[tx, ty + r * 0.2], [(tx + ex) / 2, ty - r * 0.1], [ex, ey]], false, 5), c[3], 1.6);
      for (let j = 0; j < 6; j++) P.detail(ell(ex + (hash(k + j * 7) - 0.5) * r * 0.36, ey + (hash(k * 3 + j) - 0.5) * r * 0.22, r * 0.085, r * 0.07), j % 2 ? c[0] : c[1]);
    }
  }
}
const HAZE = [
  ['#fff8e4', '#ffeccc', '#fcdcb8', '#f4e0b4'],
  ['#fff6ec', '#ffe4d4', '#f8d0c4', '#f2dcb4'],
  ['#fffbe8', '#fff0c8', '#f8dcac', '#f0deb0'],
];
const WARM = [
  ['#fff0cc', '#fdcca4', '#f0ac98', '#d0c48c'],
  ['#fff2e4', '#fccac4', '#eca8b4', '#c8c08c'],
  ['#fff8d4', '#fce0a4', '#f0c088', '#ccc488'],
  ['#fff6f4', '#ecd0e4', '#ccacd4', '#c4c094'],
];
const KIND = ['daisy', 'cup', 'lace', 'bud'];
// (each layer is one long strip, `w` px of it, its foot at y 0, drawn at its own slide)
const farRow = (w) => piece(`pm:row:far:${w}`, [0, -450, w, 60], (P) => {
  for (let k = 0; k * 74 < w + 80; k++) {
    const x = k * 74 + 30 * hash(k * 3.1);
    far(P, x, 60, 150 + 190 * hash(k * 7.7 + 2), 26 + 26 * hash(k + 4), KIND[Math.floor(hash(k * 2.3 + 9) * 4)], HAZE[k % 3], (hash(k + 20) - 0.5) * 50);
  }
  P.detail(poly([[0, -120], [w, -120], [w, 60], [0, 60]]), lin(0, -120, 0, 60, [[0, rgba('#ffe4b0', 0)], [1, rgba('#ffe4b0', 0.9)]]));
}, { lw: 0.01 });
const nearRow = (w) => piece(`pm:row:mid:${w}`, [0, -450, w, 70], (P) => {
  for (let k = 0; k * 132 < w + 100; k++) {
    const x = k * 132 + 60 * hash(k * 5.3 + 1);
    far(P, x, 70, 120 + 200 * hash(k * 3.9 + 5), 34 + 26 * hash(k + 14), KIND[[0, 3, 1, 2, 0, 1][k % 6]], WARM[k % 4], (hash(k + 31) - 0.5) * 70);
  }
  P.detail(poly([[0, -90], [w, -90], [w, 70], [0, 70]]), lin(0, -90, 0, 70, [[0, rgba('#fbc890', 0)], [1, rgba('#f8bc8c', 0.92)]]));
}, { lw: 0.01 });
// the tall grass just behind the path
const GRASS = [['#e8d878', '#b4b458', '#849458'], ['#f4dc88', '#c4b45c', '#8c9458'], ['#dcd480', '#a4b064', '#74905c']];
const grassRow = (w) => piece(`pm:row:near:${w}`, [0, -190, w, 60], (P) => {
  for (let k = 0; k * 9 < w + 20; k++) {
    const x = k * 9 + 6 * hash(k);
    const h = 60 + 120 * hash(k * 1.7 + 3) * (0.6 + 0.4 * Math.sin(k * 0.09));
    const C = GRASS[k % 3];
    const lean = (hash(k + 50) - 0.5) * 46;
    P.detail(poly(ribbon(cr([[x, 60], [x + lean * 0.3, -h * 0.5], [x + lean, -h]], false, 6), (u) => 9 * (1 - u) ** 0.75 + 0.4)), lin(0, -h, 0, 50, [[0, C[0]], [0.5, C[1]], [1, C[2]]]));
    if (k % 13 === 4) for (let j = 0; j < 7; j++) P.detail(ell(x + lean + (j % 2 ? 3 : -3), -h + j * 6 - 6, 3, 5, j % 2 ? 0.4 : -0.4), C[0]);
  }
  P.detail(poly([[0, -60], [w, -60], [w, 60], [0, 60]]), lin(0, -60, 0, 60, [[0, rgba('#f0a888', 0)], [1, rgba('#e88c88', 0.95)]]));
}, { lw: 0.01 });

export function drawPetalBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.look?.painted !== 'petalmeadow') return;
  const night = map.night ?? 0;
  const day = 1 - night;
  const wind = map.pmWind ? 1 : 0;
  const bottom = Math.max(0, map.height - height);
  const lift = bottom - cam.y;
  const horizon = map.groundY - bottom;
  // the sun, low and huge behind the flowers (or the moon, in the same place)
  const sx = width * 0.66 - cam.x * 0.02;
  const sy = horizon - 120 + lift * 0.03;
  glow(ctx, sx, sy, 330, '#fff2c0', 0.95 * day);
  glow(ctx, sx, sy, 190, '#d8dcff', 0.7 * night);
  ctx.fillStyle = mixHex('#fffbe4', '#f6f4ff', night);
  ctx.beginPath();
  ctx.arc(sx, sy, 38, 0, TAU);
  ctx.fill();
  const strip = (row, f, breathe) => {
    const w = Math.ceil((map.width * f + width + 40) / 10) * 10;
    ctx.save();
    ctx.translate(-cam.x * f - 10, horizon + 10 + lift * f * 0.5);
    if (wind) ctx.transform(1, 0, Math.sin(time * 1.1 + f * 9) * 0.03 + 0.03, 1, 0, 0);
    if (breathe) ctx.scale(1, 1 + Math.sin(time * 0.9 + f * 6) * breathe);
    both(ctx, row(w));
    ctx.restore();
  };
  strip(farRow, BACK[1].f, 0.003);
  // the light through the mist: long slow rays from the sun
  if (day > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(sx, sy);
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU + time * 0.012 + Math.sin(time * 0.1 + k) * 0.05;
      const g = ctx.createLinearGradient(0, 0, Math.cos(a) * 420, Math.sin(a) * 420);
      g.addColorStop(0, `rgba(255,228,150,${0.2 * day})`);
      g.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const s = 0.05 + 0.04 * hash(k + 3);
      ctx.lineTo(Math.cos(a - s) * 460, Math.sin(a - s) * 460);
      ctx.lineTo(Math.cos(a + s) * 460, Math.sin(a + s) * 460);
      ctx.fill();
    }
    ctx.restore();
  }
  strip(nearRow, BACK[2].f, 0.005);
  // seeds hanging in the light, hardly sinking at all
  for (let k = 0; k < 22; k++) {
    const x = (((hash(k) * 900 - cam.x * 0.3 + (wind ? time * (20 + 20 * hash(k + 2)) : Math.sin(time * 0.3 + k) * 4)) % (width + 40)) + width + 40) % (width + 40) - 20;
    const y = ((hash(k + 40) * height + time * 3) % (height + 20)) - 10;
    const a = (0.35 + 0.35 * Math.sin(time * 0.8 + k * 2)) * (0.3 + 0.7 * day);
    glow(ctx, x, y, 3 + 2.4 * hash(k + 8), '#fffbe0', a);
  }
  strip(grassRow, BACK[3].f, 0);
  if (night > 0.02) {
    ctx.fillStyle = `rgba(36,24,84,${0.5 * night})`;
    ctx.fillRect(0, 0, width, height);
    // fireflies in the grass
    for (let k = 0; k < 16; k++) {
      const x = (((hash(k + 3) * 1200 - cam.x * 0.5 + Math.sin(time * 0.5 + k) * 18) % (width + 40)) + width + 40) % (width + 40) - 20;
      const y = horizon - 30 - 130 * hash(k + 60) + lift * 0.25 + Math.sin(time * 0.8 + k * 3) * 8;
      const a = night * Math.max(0, Math.sin(time * 1.2 + k * 2.4)) ** 2;
      glow(ctx, x, y, 11, '#ffe87a', a * 0.8);
      glow(ctx, x, y, 3, '#fffce0', a);
    }
  }
}
