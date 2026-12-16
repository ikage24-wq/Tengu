// Behind Lantern Lagoon: the hour before the lamps, which here goes on most of the day. A sky like the inside of a shell, the
// sea so flat you can't tell where it starts, islands standing on their own reflections, and the little boats that row paper
// fish home.
// Layers and how much each moves with you: layout.js BACK.
import { TAU, piece, poly, ell, cr, lin, rad, rgba, mixHex, lerp, clamp, ribbon } from '../bossart/kit.js';
import { DYE, hash, rect, soft, smooth, both, glow } from './paint.js';
import { BACK } from './layout.js';
import { phase } from '../phase.js';

const F = BACK.map((b) => b.f);
const HAZE = '#f0c8d8';
const haze = (c, k) => mixHex(c, HAZE, k);

const sky = (w, h) => piece(`ll:sky:${w}:${h}:far`, [0, 0, w, h], (P) => {
  P.detail(rect(0, 0, w, h), lin(0, 0, 0, h, [[0, '#5cacd0'], [0.26, '#94c8dc'], [0.5, '#d4cce4'], [0.72, '#ffcccc'], [0.9, '#ffe0b4'], [1, '#fff0c4']]));
}, { lw: 0 });
const sea = (w, h) => piece(`ll:sea:${w}:${h}:far`, [0, 0, w, h], (P) => {
  P.detail(rect(0, 0, w, h), lin(0, 0, 0, h, [[0, '#ffe8c4'], [0.05, '#fcd4cc'], [0.16, '#c8c4e0'], [0.36, '#88bcd8'], [1, '#4888bc']]));
}, { lw: 0 });
const sun = () => piece('ll:sun:far', [-120, -120, 120, 120], (P) => {
  P.detail(ell(0, 0, 118, 118), rad(0, 0, 118, [[0, rgba('#fff8d8', 0.9)], [0.24, rgba('#ffe8b0', 0.45)], [1, rgba('#ffd8b0', 0)]]));
  P.detail(ell(0, 0, 17, 17), rad(-4, -4, 24, [[0, '#ffffff'], [0.7, '#fff8d8'], [1, '#ffeab0']]));
}, { lw: 0 });
// a cloud in a place without wind: long, combed flat, one above another
const cloud = (n) => piece(`ll:cloud:${n}:far`, [-130, -30, 130, 14], (P) => {
  const m = 3 + (n % 3);
  for (let k = 0; k < m; k++) {
    const w = 50 + 66 * hash(n * 3 + k);
    const x = 44 * (hash(n * 5 + k) - 0.5);
    const y = -k * 6.4 + 3;
    const s = poly(ribbon([[x - w, y], [x - w * 0.3, y - 1.6], [x + w * 0.4, y + 0.8], [x + w, y - 1]], (u) => 1.5 + (7.5 - k) * Math.sin(Math.PI * u) ** 0.8, { n: 10 }));
    P.detail(s, lin(0, y - 5, 0, y + 5, [[0, '#fffaf2'], [1, ['#ffd0cc', '#f4c8dc', '#e4cce8'][k % 3]]]));
  }
}, { lw: 0 });

// An island asleep on the water: a hump or two, trees like brushed moss, a few houses at its foot. (0, 0) the middle of its
// waterline
const island = (n) => piece(`ll:island:${n}:far`, [-120, -86, 120, 3], (P) => {
  const C = (c, k = 0.46) => haze(c, k);
  const w = 62 + 46 * hash(n * 2.7);
  const h = 34 + 40 * hash(n * 4.1);
  const humps = [];
  for (let k = 0; k <= 22; k++) {
    const u = k / 22;
    humps.push([lerp(-w, w, u), -h * Math.sin(Math.PI * u) ** 0.7 * (0.62 + 0.38 * Math.sin(u * 6 + n * 2.3)) - 1]);
  }
  const s = poly(cr([[-w - 8, 1], ...humps, [w + 8, 1]], false, 4));
  P.detail(s, lin(0, -h, 0, 2, [[0, C('#7c88c4', 0.3)], [1, C('#b4a4d4', 0.4)]]));
  for (let k = 0; k < 30; k++) {
    const u = hash(k * 2.3 + n);
    const i = Math.round(u * 22);
    const [x, y] = humps[i];
    P.detail(ell(x + 6 * hash(k), y + 3 + 13 * hash(k * 5), 7 + 4 * hash(k * 3), 4.4), rgba(k % 2 ? '#64a8b4' : '#8c94cc', 0.42), { clip: s });
  }
  P.detail(poly(cr([[-w - 8, 1], [-w * 0.6, -3], [0, -4], [w * 0.6, -3], [w + 8, 1]], false, 5)), C('#ffe4cc', 0.1));
  for (let k = 0; k < 4; k++) {
    const x = lerp(-w * 0.55, w * 0.55, (k + 0.3 + 0.4 * hash(n + k)) / 4);
    P.detail(rect(x - 4, -11, 8, 8), C('#fff4e8', 0.1));
    P.detail(poly([[x - 6, -10], [x, -16], [x + 6, -10]]), C(k % 2 ? '#e87878' : '#6c8ccc', 0.28));
    P.detail(rect(x - 1.2, -8, 2.4, 2.6), '#ffd890');
  }
}, { lw: 0 });
const HOMES = (n) => {
  const w = 62 + 46 * hash(n * 2.7);
  return Array.from({ length: 4 }, (_, k) => lerp(-w * 0.55, w * 0.55, (k + 0.3 + 0.4 * hash(n + k)) / 4));
};

// a rowing boat with a paper fish standing in it as big as it can carry; its rowers are one brush stroke each
const KINDS = ['koi', 'ray', 'turtle', 'star'];
const boat = (n) => piece(`ll:fleet:${n}:mid`, [-44, -56, 48, 10], (P) => {
  const k = 0.2;
  const D = DYE[['red', 'teal', 'gold', 'violet'][n % 4]].map((c) => haze(c, k));
  const ink = haze('#3c3064', 0.22);
  const o = { lw: 1.6, lc: ink };
  const kind = KINDS[n % 4];
  P.add(rect(-1.5, -16, 3, 12), haze('#8a6440', 0.2), true, o);
  if (kind === 'koi') {
    const s = P.add(smooth([[-26, -28], [-12, -42], [8, -40], [20, -30], [34, -42], [33, -26], [36, -12], [21, -22], [6, -15], [-14, -16]], 6), rad(0, -28, 32, [[0, '#fff8e0'], [0.5, D[1]], [1, D[2]]]), true, o);
    P.detail(ell(-16, -30, 2.4, 2.4), ink, { clip: s });
    for (let j = 0; j < 4; j++) P.stroke(cr([[-6 + j * 7, -38], [-2 + j * 7, -28], [-6 + j * 7, -18]], false, 4), '#fffdf0', 1.2, { clip: s });
  } else if (kind === 'ray') {
    const s = P.add(smooth([[-34, -30], [-10, -40], [2, -42], [14, -40], [38, -30], [14, -22], [4, -12], [-8, -22]], 6), rad(2, -30, 34, [[0, '#f4fff0'], [0.5, D[1]], [1, D[2]]]), true, o);
    for (const [x, y] of [[-10, -32], [2, -34], [14, -32], [2, -25]]) P.detail(ell(x, y, 2, 1.8), '#ffffff', { clip: s });
  } else if (kind === 'turtle') {
    for (const [x, y, a] of [[-22, -18, 0.6], [22, -18, -0.6], [-28, -31, -0.2], [28, -34, 0.3]]) P.add(ell(x, y, 9, 4.6, a), D[1], true, o);
    const s = P.add(ell(0, -28, 23, 15), rad(0, -26, 28, [[0, '#fffce0'], [0.5, D[1]], [1, D[2]]]), true, o);
    for (const q of [[[-12, -42], [-8, -28], [-12, -14]], [[12, -42], [8, -28], [12, -14]], [[-24, -28], [0, -30], [24, -28]]]) P.stroke(cr(q, false, 4), D[3], 1.2, { clip: s });
  } else {
    const p = [];
    for (let j = 0; j < 50; j++) {
      const a = (j / 50) * TAU;
      const r = 13 + 9 * Math.max(0, Math.cos(a * 5)) ** 0.8;
      p.push([Math.sin(a) * r, -30 - Math.cos(a) * r]);
    }
    P.add(poly(p), rad(0, -30, 24, [[0, '#fffbe8'], [0.5, D[1]], [1, D[2]]]), true, o);
    for (let j = 0; j < 5; j++) P.detail(ell(Math.sin((j / 5) * TAU) * 12, -30 - Math.cos((j / 5) * TAU) * 12, 1.8, 1.8), '#ffffff');
  }
  P.add(poly(cr([[-38, -8], [-30, 1], [28, 1], [40, -9], [26, -5], [-24, -4]], true, 5)), lin(0, -9, 0, 2, [[0, haze('#d4a0a0', 0.1)], [1, haze('#70507c', 0.2)]]), true, o);
  P.add(soft(27, -19, 6, 13, 3), haze('#6c7cc0', 0.2), true, o);
  P.add(ell(30, -22, 3.4, 3.4), haze('#f4c8b0', 0.1), true, o);
  P.add(poly(cr([[24, -23], [30, -29], [36, -23]], true, 4)), haze('#e8c080', 0.1), true, o);
}, { lw: 1.6 });

// the fish traps: rows of poles with nets between, a lamp on every other one
const TRAP = { w: 150, poles: [0, 34, 70, 104, 142], lamps: [34, 104] };
const traps = (n) => piece(`ll:traps:${n}:mid`, [-8, -66, TRAP.w + 8, 4], (P) => {
  const c = haze('#5c5090', 0.16);
  const tops = TRAP.poles.map((x, k) => [x, -34 - 14 * hash(n * 3 + k)]);
  for (let k = 0; k < tops.length - 1; k++) {
    const [[x0, y0], [x1, y1]] = [tops[k], tops[k + 1]];
    const s = poly([...cr([[x0, y0 + 6], [(x0 + x1) / 2, (y0 + y1) / 2 + 15], [x1, y1 + 6]], false, 6), [x1, 0], [x0, 0]]);
    P.detail(s, rgba(c, 0.12));
    for (let x = x0 - 40; x < x1 + 40; x += 7) for (const d of [-1, 1]) P.stroke([[x, -50], [x + d * 40, 2]], rgba(c, 0.4), 0.8, { clip: s });
    P.stroke(cr([[x0, y0 + 6], [(x0 + x1) / 2, (y0 + y1) / 2 + 15], [x1, y1 + 6]], false, 6), rgba(c, 0.8), 1.2);
  }
  tops.forEach(([x, y]) => {
    P.stroke([[x, 2], [x + 1, y * 0.5], [x, y]], c, 4);
    P.stroke([[x - 0.6, 2], [x + 0.4, y * 0.5], [x - 0.6, y]], haze('#c4a4c0', 0.2), 1.6);
  });
}, { lw: 0 });
const poleTop = (n, k) => -34 - 14 * hash(n * 3 + k);
const traplamp = () => piece('ll:traplamp:mid', [-7, -2, 7, 17], (P) => {
  P.stroke([[0, -1], [0, 3]], '#5c5090', 1.4);
  P.add(ell(0, 9, 5.4, 6), rad(0, 10, 8, [[0, '#fffbe0'], [0.6, '#ffd080'], [1, '#f09868']]), true, { lw: 1.5, lc: '#5c5090' });
}, { lw: 1.5 });

const STARS = Array.from({ length: 90 }, (_, k) => [hash(k * 1.3), hash(k * 2.9), 0.5 + 0.9 * hash(k * 4.7), hash(k * 7.7) * TAU]);
const FLEET = [[0.1, 0], [0.31, 1], [0.5, 2], [0.72, 3], [0.9, 0]];

export function drawFar(ctx, cam, width, height, time, map, L, wind = 0) {
  const night = map.night ?? 0;
  const rise = L.H - height - cam.y; // how far the camera has climbed
  const put = (pc, x, y, sx = 1, sy = sx) => {
    ctx.save();
    ctx.translate(x, y);
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    both(ctx, pc);
    ctx.restore();
  };
  // something on the water and its picture in it
  const twice = (pc, x, y, s = 1, a = 0.5, dx = 0) => {
    ctx.save();
    ctx.globalAlpha *= a;
    put(pc, x + dx, y, s, -s * 0.86);
    ctx.restore();
    put(pc, x, y, s);
  };
  const W = Math.ceil(width);
  const HZ = height * 0.36 + rise * F[1];
  const hz = Math.ceil(HZ);
  put(sky(W, 190), 0, 0, 1, hz / 190);
  // the water goes on past the bottom of the view, however high you are
  put(sea(W, 260), 0, hz, 1, Math.max(0.2, (height - hz + 4) / 260));
  const sx = width * 0.67 - cam.x * F[0];
  const sy = HZ - 24;
  if (night < 0.98) {
    ctx.save();
    ctx.globalAlpha *= 1 - night;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, HZ);
    ctx.clip();
    put(sun(), sx, sy);
    ctx.restore();
    // its road across the water
    const glitter = phase(map, 'lagoon:glitter', time, 0.9 + wind);
    for (let k = 0; k < 22; k++) {
      const y = HZ + 2 + k * k * 0.21 + k * 1.6;
      const w = (8 + k * 1.5) * (0.6 + 0.4 * Math.sin(glitter + k * 1.7));
      ctx.fillStyle = `rgba(255,250,220,${0.85 - k * 0.034})`;
      ctx.beginPath();
      ctx.ellipse(sx + Math.sin(time * 0.6 + k * 2.1) * (1 + k * 0.22) * (1 + 2 * wind), y, w, 0.7 + k * 0.05, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  // clouds, and the same clouds in the sea
  const drift = phase(map, 'lagoon:clouds', time, 0.5 + 8 * wind);
  const span = width + 320;
  for (let k = 0; k < 6; k++) {
    const x = ((((k * 173 + drift * (0.6 + 0.3 * hash(k)) - cam.x * F[0] * 2) % span) + span) % span) - 150;
    const up = 30 + 84 * hash(k * 1.7);
    ctx.save();
    ctx.globalAlpha *= (1 - 0.8 * night) * 0.95;
    put(cloud(k), x, HZ - up - 12, 0.8 + 0.4 * hash(k * 3));
    ctx.globalAlpha *= 0.4;
    put(cloud(k), x, HZ + up * 0.7 + 10, 0.8 + 0.4 * hash(k * 3), -0.6);
    ctx.restore();
  }
  if (night > 0.01) {
    ctx.fillStyle = `rgba(20,22,84,${0.72 * night})`;
    ctx.fillRect(0, 0, width, height);
    for (const [u, v, r, p] of STARS) {
      const a = night * (0.4 + 0.5 * (0.5 + 0.5 * Math.sin(time * 1.1 + p)));
      const [x, y] = [u * width, v * (HZ - 14)];
      ctx.fillStyle = `rgba(255,250,228,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      // every star twice
      if (v > 0.3) {
        ctx.fillStyle = `rgba(220,232,255,${a * 0.6})`;
        ctx.fillRect(x - 1 + Math.sin(time * 1.3 + p) * 0.8, HZ + (HZ - y) * 0.8, 2 + r, 1);
      }
    }
    const mx = width * 0.3;
    const my = Math.max(34, HZ - 92);
    glow(ctx, mx, my, 62, '#c8d4ff', 0.6 * night);
    ctx.fillStyle = `rgba(255,252,236,${night})`;
    ctx.beginPath();
    ctx.arc(mx, my, 15, 0, TAU);
    ctx.fill();
    for (const [dx, dy, r] of [[-4, 3, 3], [5, -3, 2.2], [2, 7, 1.8]]) {
      ctx.fillStyle = `rgba(206,206,232,${0.8 * night})`;
      ctx.beginPath();
      ctx.arc(mx + dx, my + dy, r, 0, TAU);
      ctx.fill();
    }
    for (let k = 0; k < 26; k++) {
      const y = HZ + 2 + k * 4.4;
      ctx.fillStyle = `rgba(236,240,255,${night * (0.75 - k * 0.026)})`;
      ctx.beginPath();
      ctx.ellipse(mx + Math.sin(time * 0.8 + k * 1.9) * (1.4 + 2 * wind), y, (5 + k * 0.7) * (0.55 + 0.45 * Math.sin(time + k * 2.3)), 0.9, 0, 0, TAU);
      ctx.fill();
    }
    map.skyLights = [{ x: mx, y: my, r: 15, hole: 1.15, glow: false }];
  } else map.skyLights = null;
  const dusk = clamp(night * 1.4, 0, 1);
  // the islands
  const iw = L.WIDTH * F[1] + width;
  const isles = [0, 1, 2, 3, 4, 5, 6].map((k) => ({ k, x: ((k + 0.25 + 0.4 * hash(k * 5.1)) / 7) * iw - cam.x * F[1], s: 0.62 + 0.4 * hash(k * 2.2) })).filter((i) => i.x > -130 && i.x < width + 130);
  for (const { k, x, s } of isles) twice(island(k), x, HZ + 1, s, 0.5, Math.sin(time * 0.7 + k) * 0.6);
  if (night > 0.01) {
    const g = ctx.createLinearGradient(0, HZ - 90, 0, HZ + 80);
    for (const [u, a] of [[0, 0], [0.3, 0.42], [0.62, 0.5], [1, 0]]) g.addColorStop(u, `rgba(26,28,96,${a * night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, HZ - 90, width, 170);
  }
  for (const { k, x, s } of isles) HOMES(k).forEach((h, j) => {
    const on = clamp(dusk * 5 - hash(k * 3 + j) * 4, 0, 1);
    glow(ctx, x + h * s, HZ - 6 * s, 9, '#ffc868', 0.9 * on);
    glow(ctx, x + h * s + Math.sin(time * 1.6 + j) * 0.8, HZ + 9, 5, '#ffb860', 0.6 * on, 10);
  });
  // long slow gleams, far out, where the sea turns over in its sleep
  const slide = phase(map, 'lagoon:gleam', time, 2 + 9 * wind);
  for (let k = 0; k < 15; k++) {
    const v = hash(k * 3.3);
    const y = HZ + 26 + v * v * (height - HZ);
    if (y > height) continue;
    const x = ((((hash(k * 8.1) * (width + 200) + slide * (0.4 + v) - cam.x * (0.06 + 0.2 * v)) % (width + 200)) + width + 200) % (width + 200)) - 100;
    const a = Math.sin(time * 0.35 + k * 1.9);
    if (a < 0.05) continue;
    ctx.fillStyle = `rgba(255,244,236,${a * (0.34 - 0.14 * night)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, (20 + 40 * v) * (0.6 + 0.4 * a), 0.7 + 0.8 * v, 0, 0, TAU);
    ctx.fill();
  }
  // a mist lies along the far water
  const mist = ctx.createLinearGradient(0, HZ - 16, 0, HZ + 16);
  mist.addColorStop(0, 'rgba(255,236,224,0)');
  mist.addColorStop(0.5, `rgba(255,236,224,${0.5 * (1 - 0.75 * night)})`);
  mist.addColorStop(1, 'rgba(255,236,224,0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, HZ - 16, width, 32);
  // the lantern fleet, rowing home
  const fy = HZ + 17 + rise * (F[2] - F[1]) * 0.4;
  const fw = L.WIDTH * F[2] + width + 160;
  const row = phase(map, 'lagoon:fleet', time, 3.4);
  FLEET.forEach(([u, n], k) => {
    const x = ((((u * fw - row * (0.8 + 0.2 * (k % 2))) % fw) + fw) % fw) - 80 - cam.x * F[2];
    if (x < -60 || x > width + 60) return;
    const y = fy + (k % 2) * 11;
    const b = Math.sin(time * 0.9 + k * 2) * 0.7;
    const s = 0.86 + (k % 2) * 0.16;
    twice(boat(n), x, y + b, s, 0.5);
    // the oar: in, pull, out, forward
    const a = time * 1.7 + k * 1.4;
    ctx.strokeStyle = '#6c5490';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 27 * s, y - 13 * s);
    ctx.lineTo(x + (18 + 11 * Math.cos(a)) * s, y + 2 + 3 * Math.sin(a));
    ctx.stroke();
    if (Math.sin(a) > 0.2) {
      ctx.strokeStyle = `rgba(255,255,255,${0.6 * Math.sin(a)})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(x + (18 + 11 * Math.cos(a)) * s, y + 5, 6, 1.4, 0, 0, TAU);
      ctx.stroke();
    }
    glow(ctx, x, y - 28 * s, 36 * s, ['#ffb080', '#a0f0d8', '#ffe080', '#d0b0ff'][n % 4], 0.22 + 0.6 * dusk);
    glow(ctx, x + Math.sin(time * 1.4 + k), y + 20 * s, 14 * s, ['#ffa070', '#80e0c8', '#ffd870', '#c0a0ff'][n % 4], 0.15 + 0.5 * dusk, 26 * s);
  });
  // the fish traps
  const ty = HZ + 44 + rise * (F[3] - F[1]) * 0.5;
  const tw = L.WIDTH * F[3] + width;
  for (let k = 0; k < Math.ceil(tw / 330); k++) {
    const x = k * 330 + 60 * hash(k * 3.1) - cam.x * F[3];
    if (x < -170 || x > width + 20) continue;
    const y = ty + 8 * (k % 2);
    twice(traps(k % 4), x, y, 1, 0.4, Math.sin(time * 0.9 + k) * 0.8);
    TRAP.lamps.forEach((px, j) => {
      const top = poleTop(k % 4, TRAP.poles.indexOf(px));
      const sw = Math.sin(time * 1.1 + k * 2 + j) * (0.07 + 0.2 * wind);
      ctx.save();
      ctx.translate(x + px + 4, y + top + 1);
      ctx.rotate(sw);
      both(ctx, traplamp());
      ctx.restore();
      glow(ctx, x + px + 4, y + top + 10, 18, '#ffc870', 0.3 + 0.6 * dusk);
      for (let q = 0; q < 3; q++) glow(ctx, x + px + 4 + Math.sin(time * 1.5 + q * 2 + k) * 2, y + 8 + q * 11 - top * 0.3, 7 - q, '#ffc870', (0.3 + 0.5 * dusk) * (1 - q * 0.25), 4);
    });
  }
}
