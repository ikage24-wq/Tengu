// Behind Windy Canyon: a bright sky with every cloud in it parked in rows, hot-air balloons (they need no wind) going
// straight up and straight down, and past them the rock going on like a sea, wave after wave that never broke.
// Layers and how much each moves with you: layout.js BACK.
import { TAU, piece, poly, ell, cr, lin, rad, rgba, mixHex, lerp, clamp } from '../bossart/kit.js';
import { ST, SOCK, TEAL, GOLD, BLUE, BEDS, CLOUD, hash, rect, soft, smooth, both, glow, flow, sample, curl } from './paint.js';
import { BACK } from './layout.js';
import { phase } from '../phase.js';
import { toward } from '../livekit.js';

const F = BACK.map((b) => b.f);
const FAR = { lw: 0 };

const sky = (w, h) => piece(`sw:sky:${w}:${h}:far`, [0, 0, w, h], (P) => {
  P.detail(rect(0, 0, w, h), lin(0, 0, 0, h, [[0, '#48b0d0'], [0.34, '#84d4dc'], [0.62, '#c4ecd8'], [0.82, '#fff2cc'], [1, '#ffdcb4']]));
}, FAR);
const sun = () => piece('sw:sun:far', [-110, -110, 110, 110], (P) => {
  P.detail(ell(0, 0, 108, 108), rad(0, 0, 108, [[0, rgba('#fffbe0', 0.85)], [0.25, rgba('#fff0b8', 0.4)], [1, rgba('#fff0c0', 0)]]));
  // the sun, with a swirl in it
  P.detail(ell(0, 0, 21, 21), rad(-5, -6, 28, [[0, '#ffffff'], [0.7, '#fff6c8'], [1, '#ffe49c']]));
  P.stroke(Array.from({ length: 40 }, (_, i) => [Math.cos(i * 0.3) * (1 + i * 0.36), Math.sin(i * 0.3) * (1 + i * 0.36)]), rgba('#ffcc78', 0.6), 1.8);
}, FAR);
// a parked cloud: chocks under it, and the space next to it painted on the sky
const parked = (n, chocks = true) => piece(`sw:parked:${n}:${chocks}:far`, [-46, -30, 46, 14], (P) => {
  const s = new Path2D();
  const p = [];
  for (let k = 0; k < 5; k++) p.push([lerp(-25, 25, k / 4), -5 - 7 * Math.sin((k / 4) * Math.PI) - 3 * hash(n + k), 10 + 5 * Math.sin((k / 4) * Math.PI) + 2 * hash(n * 3 + k)]);
  for (const [x, y, r] of p) s.addPath(ell(x, y, r, r * 0.82));
  s.addPath(soft(-32, -8, 64, 13, 6));
  P.detail(s, lin(0, -26, 0, 6, [[0, '#ffffff'], [0.6, '#f2f6ff'], [1, '#c4d8ee']]));
  for (const [x, y, r] of p) P.stroke(Array.from({ length: 8 }, (_, i) => [x + Math.cos(0.5 + i * 0.28) * r * 0.8, y + Math.sin(0.5 + i * 0.28) * r * 0.66]), rgba('#a4bce0', 0.3), 1.4, { clip: s });
  if (chocks) for (const q of [-18, 18]) P.detail(poly([[q - 5, 10], [q, 4], [q + 5, 10]]), '#f09070');
}, FAR);
const bays = (n) => piece(`sw:bays:${n}:far`, [-2, -12, n * 92 + 2, 16], (P) => {
  for (let k = 0; k <= n; k++) P.stroke([[k * 92, -8], [k * 92 - 4, 12]], rgba('#ffffff', 0.75), 2);
}, FAR);

// hot-air balloons: each a striped one of its own shape. (0, 0) under the basket
const BALLOONS = [[SOCK, 15], [TEAL, 13], [GOLD, 16]];
const balloon = (n) => piece(`sw:balloon:${n}:far`, [-34, -88, 34, 4], (P) => {
  const [C, r] = BALLOONS[n];
  const soft2 = (c) => mixHex(c, '#d8eee4', 0.22);
  const ink = { lw: 1.5, lc: mixHex(C[3], '#b8b4d4', 0.35) };
  for (const s of [-1, 1]) P.stroke([[s * 4, -8], [s * r * 0.46, -32]], mixHex('#80524a', '#d8eee4', 0.2), 1);
  const R = r * 1.75;
  const b = P.add(smooth([[-5, -28], [-R * 0.74, -44], [-R, -62], [-R * 0.62, -80], [0, -86], [R * 0.62, -80], [R, -62], [R * 0.74, -44], [5, -28]], 6), soft2(C[0]), true, ink);
  for (const [a, c] of [[-0.82, 1], [-0.26, 1], [0.36, 2]]) {
    const q = (u) => cr([[u * 5, -27], [u * R * 0.8, -44], [u * R, -62], [u * R * 0.66, -80], [0, -87]], false, 6);
    P.detail(poly([...q(a), ...q(a + 0.3).reverse()]), soft2(C[c]), { clip: b });
  }
  P.stroke(cr([[R * 0.9, -58], [R * 0.66, -44], [2, -27]], false, 6), rgba('#503c78', 0.2), 6, { clip: b });
  P.stroke(cr([[-R * 0.74, -66], [-R * 0.5, -77], [-R * 0.16, -82]], false, 6), rgba('#ffffff', 0.8), 2.4, { clip: b });
  P.add(soft(-5.4, -9, 10.8, 10, 2.4), soft2('#c08c60'), true, ink);
  P.stroke([[-5, -5], [5, -5]], soft2('#eac490'), 1.4);
}, FAR);

// ---------- the stone sea ----------
// One wave of it: rises from the left, curls over to the right (`dir` -1 the other way). (x, y) the foot of its curl.
function breaker(P, x, y, s, dir, C, seed, { depth = 260, lw = 0, lc = null } = {}) {
  const q = (u, v) => [x + dir * u * s, y + v * s];
  const r = 30 * s;
  const [c0, c1] = [q(-6, -98)[0], q(0, -98 + 30)[1]];
  const [cO, cI] = curl(c0, c1, r, { dir, turns: 1.35, w0: r * 0.46, gap: r * 0.2, n: 40 });
  const O = [...sample([[q(-520, 0)[0], y + depth], q(-380, 76), q(-270, 26), q(-190, 4), q(-130, -34), q(-76, -78), q(-34, -97), [c0, c1 - r]], 40), ...cO];
  const I = [...sample([[q(190, 0)[0], y + depth], [q(100, 0)[0], y + 4 * s], q(34, -6), q(0, -28), q(-16, -56), [c0, c1 - r * 0.54]], 40), ...cI];
  // (the body under its back, down out of sight, so it never shows a gap)
  P.detail(poly([...O.slice(0, 40), ...I.slice(0, 40).reverse(), [q(-520, 0)[0], y + depth]]), C[2][0]);
  flow(P, O, I, { beds: C, seed, n: 9, line: lw > 0, lw, crust: 1.6 * s + 0.6, shade: 0.5, wob: 0.014, base: C[2][0] });
  void lc;
}
const tint = (k, c) => BEDS.map(([b, t]) => [mixHex(b, c, k), t]);
const HAZE = '#dcdcf0';
const SEAS = {
  far: { w: 760, h: 300, waves: [[150, 0, 0.66, 1], [420, 8, 0.86, -1], [640, 4, 0.7, 1]], C: tint(0.66, HAZE) },
  mid: { w: 900, h: 380, waves: [[210, 6, 1.12, 1], [620, 0, 1.36, 1], [860, 26, 0.94, -1]], C: tint(0.54, HAZE) },
  near: { w: 2 * 560, h: 420, waves: [[330, 10, 1.5, 1], [880, 0, 1.28, -1]], C: tint(0.42, '#d4c4e4') },
};
const sea = (key) => piece(`sw:sea:${key}:far`, [0, -190, SEAS[key].w, SEAS[key].h - 190], (P) => {
  const { w, waves, C } = SEAS[key];
  for (const [x, y, s, d] of [...waves].sort((a, b) => a[1] - b[1])) for (const o of [-w, 0, w]) if (x + o > -540 * s && x + o < w + 540 * s) breaker(P, x + o, y, s, d, C, 1 + (x % 5) * 0.3);
  // dust lying in the troughs
  P.detail(rect(-2, -40, w + 4, 300), lin(0, -40, 0, 150, [[0, rgba(key === 'near' ? '#ecccdc' : '#fff0e4', 0)], [1, rgba(key === 'near' ? '#e8c8dc' : '#fff0e4', 0.85)]]));
}, FAR);

const STARS = Array.from({ length: 80 }, (_, k) => [hash(k * 1.7), hash(k * 3.1), 0.5 + 0.8 * hash(k * 5.3), hash(k * 7.1) * TAU]);
const ROWS = [[26, 0.8, 0], [70, 0.62, 46], [104, 0.46, 12]];

export function drawFar(ctx, cam, width, height, time, map, L, wind = 0) {
  const night = map.night ?? 0;
  const rise = L.H - height - cam.y; // how far the camera has climbed
  const put = (pc, x, y, s = 1, sy = s) => {
    ctx.save();
    ctx.translate(x, y);
    if (s !== 1 || sy !== 1) ctx.scale(s, sy);
    both(ctx, pc);
    ctx.restore();
  };
  const W = Math.ceil(width);
  put(sky(W, 360), 0, 0, 1, height / 360);
  const [sx, sy] = [width * 0.74 - cam.x * F[0], 78 + rise * F[0]];
  if (night < 0.98) {
    ctx.save();
    ctx.globalAlpha *= 1 - night;
    put(sun(), sx, sy);
    ctx.restore();
  }
  if (night > 0.01) {
    ctx.fillStyle = `rgba(30,24,84,${0.7 * night})`;
    ctx.fillRect(0, 0, width, height);
    for (const [u, v, r, p] of STARS) {
      ctx.fillStyle = `rgba(255,250,228,${night * (0.35 + 0.5 * (0.5 + 0.5 * Math.sin(time * 1.2 + p)))})`;
      ctx.beginPath();
      ctx.arc(u * width, v * height * 0.62, r, 0, TAU);
      ctx.fill();
    }
    ctx.save();
    ctx.globalAlpha *= night;
    glow(ctx, sx, sy, 70, '#fff0c8', 0.4);
    ctx.fillStyle = '#fff6dc';
    ctx.beginPath();
    ctx.arc(sx, sy, 15, 0.5 * Math.PI - 0.4, 1.5 * Math.PI + 0.1);
    ctx.quadraticCurveTo(sx - 11, sy + 1, sx + 5.8, sy + 13.8);
    ctx.fill();
    ctx.restore();
  }
  // the clouds, in their bays; when the wind is back they've all gone off somewhere, in one long easy stream
  const drift = phase(map, 'stonewind:clouds', time, 26 * wind);
  ROWS.forEach(([y, s, off], row) => {
    const step = 92 * s;
    const n = Math.ceil(width / step) + 3;
    const go = cam.x * F[0] * (2 - row * 0.4);
    const base = -((((go + off) % step) + step) % step) - step;
    const yy = y + rise * F[0];
    ctx.save();
    ctx.globalAlpha *= (1 - 0.72 * night) * (0.96 - row * 0.16);
    if (wind < 0.9) {
      ctx.save();
      ctx.globalAlpha *= 1 - wind;
      put(bays(n), base, yy, s);
      ctx.restore();
    }
    const first = Math.floor((go + off) / step);
    for (let k = 0; k < n; k++) {
      const id = first + k;
      if (hash(id * 2.3 + row * 9) < 0.24) continue; // an empty bay
      const span = n * step;
      const x = wind > 0.01 ? ((((base + (k + 0.5) * step + drift * s) % span) + span) % span) - step : base + (k + 0.5) * step;
      put(parked(((id % 4) + 4) % 4, wind < 0.2), x, yy + 13 * wind * Math.sin(id * 2.3) + Math.sin(time * 0.7 + id * 1.9) * 0.5, s * (1 + 0.012 * Math.sin(time * 0.9 + id)), s * (1 + 0.03 * Math.sin(time * 0.9 + id + 1)));
    }
    ctx.restore();
  });
  // a tiled stretch of stone sea
  const lay = (key, y, f) => {
    const w = SEAS[key].w;
    const x0 = -((((cam.x * f) % w) + w) % w);
    for (let x = x0; x < width; x += w) put(sea(key), x, y);
  };
  const dark = (a) => {
    if (night <= 0.01) return;
    const g = ctx.createLinearGradient(0, height * 0.2, 0, height);
    g.addColorStop(0, 'rgba(30,22,80,0)');
    g.addColorStop(0.5, `rgba(30,22,80,${a * night})`);
    g.addColorStop(1, `rgba(30,22,80,${a * night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, height * 0.2, width, height * 0.8);
  };
  lay('far', height * 0.6 + rise * F[1], F[1]);
  // the balloons: straight up, a rest, straight down
  for (let k = 0; k < 4; k++) {
    const span = width + 260;
    const x = ((((90 + k * 232 - cam.x * F[1] * (1 + 0.12 * k) + drift * 0.5) % span) + span) % span) - 120;
    const u = Math.sin(time * (0.11 + 0.02 * k) + k * 1.9);
    const s = [0.95, 0.62, 0.8, 0.5][k];
    const y = height * 0.42 - u * 58 + rise * F[1] + 22 * hash(k);
    const burn = Math.max(0, Math.sin(time * 2.3 + k * 2)) ** 6 * clamp(Math.cos(time * (0.11 + 0.02 * k) + k * 1.9) + 0.35, 0, 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.03 * Math.sin(time * 0.8 + k) + 0.16 * wind);
    ctx.scale(s, s);
    both(ctx, balloon(k % 3));
    glow(ctx, 0, -50, 34, '#ffd880', 0.6 * burn + 0.9 * night * (0.6 + 0.4 * burn));
    if (burn > 0.05) {
      ctx.fillStyle = `rgba(255,240,170,${burn})`;
      ctx.beginPath();
      ctx.ellipse(0, -17, 1.8, 3 + 6 * burn, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  const m = height * 0.76 + rise * F[2];
  lay('mid', m, F[2]);
  // the hours slide over it: one long soft patch of sun after another
  if (night < 0.9) for (let k = 0; k < 3; k++) {
    const span = width + 520;
    const x = ((((k * 390 + time * 9 - cam.x * F[2]) % span) + span) % span) - 260;
    glow(ctx, x, m + 44, 170, '#fff6cc', 0.34 * (1 - night), 58);
  }
  lay('near', height * 0.95 + rise * F[3], F[3]);
  // sand smoking off the near crests
  for (let k = 0; k < 12; k++) {
    const u = (time * (0.16 + 0.05 * hash(k)) + hash(k * 3)) % 1;
    const w = SEAS.near.w;
    const [wx, , s, d] = SEAS.near.waves[k % 2];
    const x = ((((wx - 34 * s * d - cam.x * F[3]) % w) + w) % w) - 60 + (d + 2 * wind) * u * 44 + 14 * hash(k * 5);
    const y = height * 0.95 + rise * F[3] - 97 * s - 3 + (u - wind * u) * u * 34 - 6 * hash(k);
    ctx.fillStyle = `rgba(255,244,220,${0.8 * Math.sin(Math.PI * u) * (1 - 0.6 * night)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + 4 * u, 1 + 1.4 * u, 0, 0, TAU);
    ctx.fill();
  }
  dark(0.34);
  // long leaning light
  if (night < 0.9) {
    ctx.save();
    ctx.globalAlpha *= (1 - night) * 0.5;
    for (let k = 0; k < 3; k++) {
      const x = ((((k * 290 + 40 - cam.x * 0.2) % (width + 400)) + width + 400) % (width + 400)) - 150;
      const a = 0.18 + 0.1 * Math.sin(time * 0.5 + k * 2);
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, `rgba(255,250,214,${a})`);
      g.addColorStop(1, 'rgba(255,250,214,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + 150, 0);
      ctx.lineTo(x + 210, 0);
      ctx.lineTo(x + 70, height);
      ctx.lineTo(x - 40, height);
      ctx.fill();
    }
    ctx.restore();
  }
  // the moon shows through the night's shade wherever there's no rock in front of it
  const [wx, wy] = [sx + cam.x, sy + cam.y];
  const rock = (x0, x1, top) => wx > x0 - 26 && wx < x1 + 26 && wy > top - 34;
  const hid = [L.SWIRL && [L.SWIRL.x - L.SWIRL.r, L.WIDTH, L.BACK.y], ...[L.CREST, ...L.DEVILS, ...L.BANDS, ...L.CLOUDS].filter(Boolean).map((p) => [p.x - 10, p.x + p.w + 80, p.y])].some((q) => q && rock(...q));
  const seen = toward(map, 'moon', hid ? 0 : 1, time, 2.5);
  map.skyLights = night > 0.02 && seen > 0.02 ? [{ x: sx, y: sy, r: 24 * seen, hole: 1.15, glow: false }] : null;
}
export { ST, BLUE, CLOUD };
