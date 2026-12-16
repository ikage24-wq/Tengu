// Frozen Peak's far view (index.js drawPeakBack; layout.js BACK lists it for the checks). The whole day at once, as on
// the mountain: a morning sky over the open sea at the foot, noon over the bergs, evening, and night at the top with the
// aurora in it. Four layers at their own depths, each with its own life.
import { TAU, piece, drawPiece, clamp, smoothU } from '../bossart/kit.js';
import { BACK } from './layout.js';
import { rgba, mixHex, lin, ell, curve, rng, sheen, glint, CORAL, LEMON, MINT, ROSE } from './paint.js';

const [, SEA_F, BERG_F, NEAR_F] = BACK.map((b) => b.f);
const pmod = (a, b) => ((a % b) + b) % b;
const ramp = (a, b, v) => smoothU(clamp((v - a) / (b - a), 0, 1));
// [how far up (0 the sea, 1 the summit), the sky's top, middle and foot]
const SKIES = [
  [0, '#86d2ee', '#c6f0ee', '#fff3d0'],
  [0.26, '#68b9f0', '#a9def6', '#e9f8f4'],
  [0.5, '#7f86d8', '#e3a5cb', '#ffd3a2'],
  [0.76, '#363c92', '#7a66b8', '#e39ab8'],
  [1, '#23296e', '#4c4a9e', '#9a78c4'],
];
const NIGHT = ['#141a44', '#262f6c', '#4a5292'];
function skyAt(c, k) {
  for (let i = 1; i < SKIES.length; i++) {
    const [u1, ...b] = SKIES[i];
    const [u0, ...a] = SKIES[i - 1];
    if (c <= u1) return mixHex(a[k], b[k], (c - u0) / (u1 - u0));
  }
  return SKIES.at(-1)[k + 1];
}
const STARS = [];
{
  const r = rng(73);
  for (let i = 0; i < 44; i++) STARS.push({ x: r(), y: r() * 0.72, s: 0.8 + r() * 1.3, per: 2.6 + r() * 3.6, off: r() * 9 });
}
const both = (ctx, pc, x, y) => {
  ctx.save();
  ctx.translate(x, y);
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
};

// What's stopped deep in each berg, soft through the ice: somebody else's summer, gone by. (x, y: its middle; q: its size)
const soft = (P, c, d, fill, a = 0.62) => P.detail(d, rgba(fill, a), { clip: c, blur: 0.6 });
const KEPT = {
  parasol(P, c, x, y, q) {
    P.stroke([[x, y - q * 0.5], [x + q * 0.1, y + q]], rgba('#a98f84', 0.55), 2, { clip: c });
    const top = curve([[x - q, y - q * 0.1], [x - q * 0.66, y - q * 0.66], [x, y - q * 0.9], [x + q * 0.66, y - q * 0.66], [x + q, y - q * 0.1], [x + q * 0.5, y - q * 0.2], [x, y - q * 0.08], [x - q * 0.5, y - q * 0.2]]);
    soft(P, c, top, '#fff2e8', 0.8);
    for (const k of [-0.62, 0, 0.62]) P.detail(ell(x + k * q, y - q * 0.4, q * 0.15, q * 0.6), rgba(ROSE, 0.7), { clip: [c, top], blur: 0.6 });
  },
  boat(P, c, x, y, q) {
    // a little yacht leaning on a wind that isn't there: two bellied sails, a round-bowed hull
    const at = (a, b) => [x + (a + (0.4 - b) * 0.12) * q, y + b * q];
    P.stroke([at(0.02, -1.12), at(0.02, 0.44)], rgba('#a98f84', 0.5), 1.6, { clip: c });
    const main = curve([at(-0.03, -1.06), at(-0.34, -0.6), at(-0.66, -0.1), at(-0.8, 0.26), at(-0.4, 0.34), at(-0.03, 0.28), at(-0.08, -0.4)]);
    const jib = curve([at(0.07, -0.9), at(0.34, -0.5), at(0.58, 0), at(0.66, 0.24), at(0.34, 0.32), at(0.07, 0.26), at(0.13, -0.3)]);
    P.detail(main, lin(x - q * 0.7, y - q, x, y + q * 0.3, [[0, rgba('#ffffff', 0.95)], [1, rgba('#cfe0f2', 0.7)]]), { clip: c, blur: 0.8 });
    P.detail(jib, lin(x, y - q, x + q * 0.7, y + q * 0.3, [[0, rgba('#c9f2dc', 0.9)], [1, rgba(MINT, 0.75)]]), { clip: c, blur: 0.8 });
    const hull = curve([at(-0.92, 0.42), at(-0.3, 0.48), at(0.4, 0.46), at(1, 0.34), at(0.78, 0.68), at(0.4, 0.86), at(-0.4, 0.86), at(-0.78, 0.72)]);
    P.detail(hull, lin(x - q, y + q * 0.4, x + q * 0.4, y + q * 0.9, [[0, rgba('#ffd0c0', 0.85)], [0.5, rgba(CORAL, 0.62)], [1, rgba('#b07aa8', 0.5)]]), { clip: c, blur: 0.8 });
    P.band([c, hull], [at(-0.9, 0.5), at(0, 0.56), at(0.96, 0.44)], () => q * 0.07, rgba('#ffffff', 0.7));
  },
  ball(P, c, x, y, q) {
    const b = ell(x, y, q * 0.8, q * 0.8);
    soft(P, c, b, '#ffffff', 0.8);
    for (const [dx, col] of [[-0.6, CORAL], [0, LEMON], [0.6, '#8fc8ea']]) P.detail(ell(x + dx * q, y, q * 0.17, q * 0.8), rgba(col, 0.72), { clip: [c, b], blur: 0.6 });
  },
  cone(P, c, x, y, q) {
    // a cone somebody dropped in: two soft scoops slumping, the wafer lit down one side
    const w = curve([[x - q * 0.4, y - q * 0.02], [x, y + q * 0.06], [x + q * 0.42, y - q * 0.06], [x + q * 0.26, y + q * 0.48], [x + q * 0.1, y + q * 0.98], [x, y + q * 1.02], [x - q * 0.1, y + q * 0.6]]);
    P.detail(w, lin(x - q * 0.4, y, x + q * 0.4, y + q * 0.3, [[0, rgba('#fbe0b4', 0.85)], [1, rgba('#cf9a86', 0.65)]]), { clip: c, blur: 0.8 });
    const scoop = (sx, sy, k, col) => {
      const b = curve([[sx - k, sy + k * 0.3], [sx - k * 0.86, sy - k * 0.5], [sx - k * 0.2, sy - k * 0.9], [sx + k * 0.6, sy - k * 0.72], [sx + k, sy + k * 0.1], [sx + k * 0.74, sy + k * 0.6], [sx + k * 0.3, sy + k * 0.42], [sx - k * 0.1, sy + k * 0.72], [sx - k * 0.6, sy + k * 0.48]]);
      P.detail(b, lin(sx - k, sy - k, sx + k * 0.8, sy + k, [[0, rgba(mixHex(col, '#ffffff', 0.7), 0.9)], [0.5, rgba(col, 0.82)], [1, rgba(mixHex(col, '#7a5aa8', 0.4), 0.7)]]), { clip: c, blur: 0.8 });
    };
    scoop(x + q * 0.02, y - q * 0.16, q * 0.52, '#cdb8f6');
    scoop(x - q * 0.05, y - q * 0.74, q * 0.42, ROSE);
  },
  hat(P, c, x, y, q) {
    soft(P, c, ell(x, y + q * 0.3, q, q * 0.28), LEMON, 0.82);
    soft(P, c, curve([[x - q * 0.5, y + q * 0.24], [x - q * 0.4, y - q * 0.4], [x, y - q * 0.56], [x + q * 0.4, y - q * 0.4], [x + q * 0.5, y + q * 0.24]]), LEMON, 0.9);
    P.stroke([[x - q * 0.5, y + q * 0.12], [x, y + q * 0.2], [x + q * 0.5, y + q * 0.12]], rgba(CORAL, 0.66), q * 0.16, { clip: c });
  },
};
const IN = [null, 'parasol', 'hat', 'boat', 'ball', 'cone', 'hat'];
// The bergs: big smooth shapes, each with its own thing deep in it. [x, width, height, colour, seed]
const BERGS = [[40, 170, 120, ROSE, 1], [236, 120, 78, LEMON, 2], [392, 230, 168, MINT, 3], [640, 140, 92, CORAL, 4], [800, 200, 142, '#b9a2f2', 5], [985, 130, 84, LEMON, 6]];
const bergPiece = ([, w, h, c, s]) => piece(`fp:berg:far:${s}`, [-w / 2 - 8, -h - 8, w / 2 + 8, 34], (P) => {
  const r = rng(s * 77);
  const k = r() * 0.3 - 0.15;
  const top = curve([[-w * 0.5, 1], [-w * 0.47, -h * 0.24], [-w * 0.36, -h * 0.4], [-w * (0.26 - k), -h * 0.82], [-w * (0.08 - k), -h], [w * (0.1 + k), -h * 0.94], [w * (0.2 + k), -h * 0.66], [w * 0.34, -h * 0.58], [w * 0.44, -h * 0.26], [w * 0.5, 1], [w * 0.24, 7], [0, 9], [-w * 0.26, 7]]);
  P.add(top, lin(0, -h, 0, 9, [[0, '#ffffff'], [0.4, '#dff3f6'], [1, '#a9dbe6']]), false);
  P.glow(top, w * 0.02, -h * 0.34, w * 0.4, mixHex(c, '#ffffff', 0.55), 0.5);
  KEPT[IN[s]](P, top, w * 0.02, -h * 0.34, Math.min(w * 0.19, h * 0.26));
  P.band(top, [[-w * (0.14 - k), -h * 0.96], [-w * 0.2, -h * 0.5], [-w * 0.3, 10]], (u) => w * 0.07 * Math.sin(Math.PI * clamp(u, 0.04, 0.96)), rgba('#ffffff', 0.6), { blur: 2 });
  P.band(top, [[w * (0.12 + k), -h * 0.9], [w * 0.22, -h * 0.4], [w * 0.34, 16]], () => w * 0.09, rgba('#7fb6d2', 0.3), { blur: 5 });
  sheen(P, top, [[w * 0.02, -h * 0.7], [-w * 0.05, -h * 0.4], [-w * 0.1, -h * 0.1]], w * 0.03, rgba('#ffffff', 0.7), { blur: 0.6 });
}, { out: '#8fbfd4', lw: 1.2 });
// the Sky Garden's islands, far enough off to be mostly air: lit from the upper left, the rock under them fading away
const islandPiece = (k) => piece(`fp:island:far:${k}`, [-64, -48, 64, 56], (P) => {
  const rock = k ? curve([[-50, 0], [-40, 12], [-22, 17], [-14, 31], [-3, 36], [6, 24], [22, 20], [38, 9], [50, 0], [18, -5], [-20, -5]]) : curve([[-52, 0], [-44, 13], [-30, 18], [-22, 34], [-8, 50], [0, 38], [10, 34], [18, 20], [36, 15], [52, 0], [20, -5], [-20, -5]]);
  P.detail(rock, lin(-20, 0, 12, 46, [[0, '#c3b4ec'], [0.5, '#9a88d2'], [1, rgba('#7f70c2', 0.25)]]));
  P.detail(curve([[-40, 4], [-18, 8], [-12, 24], [-20, 18], [-34, 12]]), rgba('#e0d6fa', 0.5), { clip: rock, blur: 2 });
  P.detail(curve([[10, 6], [44, 2], [30, 18], [14, 26], [4, 40], [6, 20]]), rgba('#6a5ab4', 0.4), { clip: rock, blur: 3 });
  // the trees first, then the lawn's lip over their feet
  const crown = (x, s, c) => {
    const t = curve([[x - s, -10], [x - s * 1.05, -10 - s * 0.6], [x - s * 0.6, -10 - s * 1.2], [x - s * 0.05, -10 - s * 1.55], [x + s * 0.6, -10 - s * 1.25], [x + s * 1.1, -10 - s * 0.55], [x + s * 0.95, -8]]);
    P.detail(t, lin(x - s * 0.6, -10 - s * 1.5, x + s * 0.6, -8, [[0, '#d2f2d6'], [0.5, c], [1, '#6faeb0']]));
    P.detail(ell(x - s * 0.35, -10 - s * 0.95, s * 0.5, s * 0.34, -0.4), rgba('#f0ffe8', 0.6), { clip: t, blur: s * 0.16 });
  };
  for (const [x, s, c] of k ? [[16, 8, '#8fcfb0'], [-8, 12, '#9ad9b4']] : [[-28, 8, '#8fcfb0'], [26, 9, '#8fcfb0'], [12, 12, '#93d4b2'], [-8, 16, '#9ddcb6']]) crown(x, s, c);
  const lawn = curve([[-55, 0], [-40, -8], [-10, -12], [30, -10], [55, 0], [40, 4], [28, 8], [16, 4], [-2, 7], [-16, 4], [-34, 8], [-44, 4]]);
  P.detail(lawn, lin(-20, -12, 10, 8, [[0, '#cdf2cf'], [0.5, '#98d9b0'], [1, '#70b3a6']]));
});
// The near layer's drifts, a panorama in tiles: the mountain's own shoulders, then the snow drifted up behind the foot.
const NW = 460;
const drifts = (x) => 34 + 22 * Math.sin(x / 118 + 0.6) + 11 * Math.sin(x / 47 + 2);
const nearPiece = (i) => piece(`fp:drift:near:${i}`, [0, -110, NW, 130], (P) => {
  const X = (x) => i * NW + x;
  const line = [];
  const low = [];
  for (let x = -20; x <= NW + 20; x += 10) {
    line.push([x, -drifts(X(x)) - 26 - 10 * Math.sin(X(x) / 210)]);
    low.push([x, -drifts(X(x) + 140) * 0.62 + 6]);
  }
  P.detail(poly2([...line, [NW + 20, 140], [-20, 140]]), lin(0, -90, 0, 60, [[0, '#e7f7f8'], [0.5, '#b9e2e8'], [1, '#93cddb']]));
  P.band(null, line.map(([x, y]) => [x, y + 2]), () => 4, rgba('#ffffff', 0.95), { n: 1 });
  P.detail(poly2([...low, [NW + 20, 140], [-20, 140]]), lin(0, -40, 0, 80, [[0, '#ffffff'], [0.3, '#d6f0f2'], [1, '#a6d9e2']]));
  P.band(null, low.map(([x, y]) => [x, y + 2]), () => 4, '#ffffff', { n: 1 });
});
const poly2 = (pts) => {
  const p = new Path2D();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
};
const driftTop = (x) => -drifts(x) - 26 - 10 * Math.sin(x / 210);
// holiday bunting between poles stood in the drifts
const POLES = [60, 250, 470, 700, 930, 1150];

export function drawPeakFar(ctx, t, cam, width, height, time, layerY, map) {
  const L = map;
  const bottom = Math.max(1, L.height - height);
  // how far up the day you are, in fine steps so the colours ease
  const c = Math.round(clamp(1 - (cam.y - 130) / (bottom - 130), 0, 1) * 128) / 128;
  const night = clamp(((map.night ?? 0) - 0.1) / 0.6, 0, 1);
  const sky = [0, 1, 2].map((k) => mixHex(skyAt(c, k), NIGHT[k], night * 0.9));
  const g = ctx.createLinearGradient(0, 0, 0, height);
  sky.forEach((q, k) => g.addColorStop([0, 0.48, 0.92][k], q));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  const dark = Math.max(night, ramp(0.6, 0.9, c));
  const seaY = layerY(96, SEA_F);

  // the sun: up out of the sea at the foot, high at noon, down again by evening
  const day = (1 - night) * (1 - ramp(0.62, 0.74, c));
  const sx = width * (0.24 + c * 0.78);
  const sy = seaY - 34 - 96 * Math.sin(Math.PI * clamp(c / 0.66, 0, 1));
  if (day > 0.01) {
    const warm = mixHex('#fff2bc', '#ff9a76', Math.round(ramp(0.3, 0.6, c) * 6) / 6); // (a few steps, so its soft light is remembered)
    ctx.save();
    ctx.globalAlpha = day;
    glint(ctx, sx, sy, 150, 0.5, rgbOf(warm));
    ctx.fillStyle = mixHex(warm, '#ffffff', 0.55);
    ctx.beginPath();
    ctx.arc(sx, sy, 19, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // stars, each on its own beat, and the moon
  if (dark > 0.02) {
    for (const s of STARS) {
      const a = dark * (0.45 + 0.55 * Math.sin((time / s.per) * TAU + s.off) ** 2);
      const x = s.x * width;
      const y = s.y * height;
      ctx.fillStyle = `rgba(255,250,236,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, s.s, 0, TAU);
      ctx.fill();
      if (s.s > 1.6) glint(ctx, x, y, s.s * 5, a * 0.35, '255,246,220');
    }
    const mx = width * 0.14;
    const my = 62 + (1 - dark) * 60;
    ctx.save();
    ctx.globalAlpha = dark;
    glint(ctx, mx, my, 74, 0.4, '226,228,255');
    ctx.fillStyle = '#fdf8ec';
    ctx.beginPath();
    ctx.arc(mx, my, 15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(214,206,236,0.6)';
    for (const [a, b, r] of [[-4, -3, 3.4], [5, 3, 2.6], [-2, 6, 2]]) {
      ctx.beginPath();
      ctx.arc(mx + a, my + b, r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    map.fpMoon = [mx, my];
  } else map.fpMoon = null;
  map.skyLights = [];
  aurora(ctx, width, height, time, Math.max(ramp(0.55, 0.95, c), night * 0.75));
  // the Sky Garden's islands, high over the summit
  const high = ramp(0.7, 0.95, c);
  if (high > 0.01) {
    ctx.save();
    ctx.globalAlpha = high * 0.92;
    both(ctx, islandPiece(0), width * 0.83 - cam.x * 0.02, 66 + Math.sin(time * 0.5) * 3);
    ctx.translate(width * 0.95 - cam.x * 0.02, 122 + Math.sin(time * 0.42 + 2) * 3);
    ctx.scale(0.55, 0.55);
    both(ctx, islandPiece(1), 0, 0);
    ctx.restore();
  }

  // the open sea out beyond the ice, the sun's (or the moon's) path glittering on it
  if (seaY < height) {
    const sg = ctx.createLinearGradient(0, seaY, 0, seaY + 120);
    sg.addColorStop(0, mixHex(sky[2], '#8fdce6', 0.45));
    sg.addColorStop(1, mixHex('#58b4cc', NIGHT[1], dark * 0.75));
    ctx.fillStyle = sg;
    ctx.fillRect(0, seaY, width, height - seaY);
    const px = day > 0.01 ? sx : width * 0.14;
    for (let i = 0; i < 26; i++) {
      const u = pmod(i * 0.618, 1);
      const y = seaY + 4 + u * 74;
      const w = 5 + u * 16;
      const a = 0.25 + 0.6 * Math.max(0, Math.sin(time * (0.9 + (i % 5) * 0.17) + i * 2.3));
      ctx.fillStyle = `rgba(255,250,226,${a})`;
      ctx.beginPath();
      ctx.ellipse(px + Math.sin(i * 12.9) * (16 + u * 80) + Math.sin(time * 0.7 + i) * 3, y, w, 1.1 + u * 0.9, 0, 0, TAU);
      ctx.fill();
    }
    // a sail, very slow
    const bx = pmod(time * 3.2 + 420 - cam.x * SEA_F, width + 120) - 60;
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.moveTo(bx, seaY - 13);
    ctx.quadraticCurveTo(bx + 8, seaY - 5, bx + 8, seaY);
    ctx.lineTo(bx, seaY);
    ctx.fill();
    ctx.fillStyle = mixHex('#e89a86', sky[1], 0.2);
    ctx.fillRect(bx - 5, seaY, 15, 2);
    // Serpent Springs' steam, away in the west
    for (let i = 0; i < 5; i++) {
      const u = pmod(time * 0.06 + i / 5, 1);
      glint(ctx, 46 - cam.x * SEA_F + u * 26 + Math.sin(u * 5 + i) * 5, seaY - 4 - u * 58, 9 + u * 18, 0.5 * Math.sin(Math.PI * u), '255,255,255');
    }
  }
  // the bergs standing in it
  const by = layerY(64, BERG_F);
  for (const [i, b] of BERGS.entries()) {
    const x = b[0] - cam.x * BERG_F + 60;
    if (x < -160 || x > width + 160 || by - b[2] > height) continue;
    // (its light in the water, then itself, then the ring of foam where it stands)
    glint(ctx, x, by + 22, b[1] * 0.5, 0.5 - dark * 0.2, '226,246,248', 30);
    both(ctx, bergPiece(b), x, by);
    ctx.strokeStyle = `rgba(255,255,255,${0.75 - dark * 0.35})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x, by + 3, b[1] * 0.52 + 2 * Math.sin(time * 0.9 + i), 7, 0, 0.12, Math.PI - 0.12);
    ctx.stroke();
    // light going slowly through it
    const u = pmod(time * 0.07 + i * 0.37, 1);
    glint(ctx, x - b[1] * 0.3 + u * b[1] * 0.6, by - b[2] * (0.3 + 0.3 * Math.sin(u * 3)), b[1] * 0.2, 0.55 * Math.sin(Math.PI * u), '255,255,255');
    // snow smoking off its top
    for (let k = 0; k < 3; k++) {
      const v = pmod(time * 0.16 + k / 3 + i * 0.2, 1);
      glint(ctx, x + v * 46, by - b[2] + 4 - v * 5 + Math.sin(v * 6) * 2, 5 + v * 8, 0.55 * Math.sin(Math.PI * v), '255,255,255');
    }
  }
  // a low mist lying on the water at their feet
  if (by < height + 40) for (let i = 0; i < 9; i++) {
    const x = pmod(i * 97 + time * (3 + (i % 3)) - cam.x * BERG_F, width + 240) - 120;
    glint(ctx, x, by + 5 + (i % 3) * 5, 130, 0.5 - dark * 0.22, '255,255,255', 15);
  }
  // the near drifts and the bunting over them
  const ny = layerY(8, NEAR_F);
  if (ny - 110 < height) {
    const ox = -cam.x * NEAR_F;
    ctx.save();
    ctx.translate(Math.round(ox), Math.round(ny));
    const x0 = -ox;
    for (let k = 0; k + 1 < POLES.length; k++) {
      const a = [POLES[k], driftTop(POLES[k]) - 34];
      const b = [POLES[k + 1], driftTop(POLES[k + 1]) - 34];
      if (b[0] < x0 - 10 || a[0] > x0 + width + 10) continue;
      bunting(ctx, a, b, time, k);
    }
    for (const p of POLES) {
      if (p < x0 - 10 || p > x0 + width + 10) continue;
      ctx.fillStyle = '#c9a488';
      ctx.fillRect(p - 1.6, driftTop(p) - 38, 3.2, 46);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(p, driftTop(p) - 38, 3.6, 2, 0, 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < 3; i++) if ((i + 1) * NW > x0 - 10 && i * NW < x0 + width + 10) both(ctx, nearPiece(i), i * NW, 0);
    // spindrift running along their crests
    for (let i = 0; i < 12; i++) {
      const x = pmod(i * 131 + time * (26 + (i % 3) * 7), 1380);
      if (x < x0 - 30 || x > x0 + width + 30) continue;
      glint(ctx, x, driftTop(x) - 3 + Math.sin(time + i) * 2, 12 + (i % 4) * 4, 0.6, '255,255,255');
    }
    ctx.restore();
  }
  // (its own dusk: the near planes sink into the evening as you climb and as night comes)
  const shade = Math.round((Math.max(night * 0.5, ramp(0.4, 0.9, c) * 0.3)) * 32) / 32;
  if (shade > 0 && seaY < height) {
    const sg = ctx.createLinearGradient(0, seaY - 90, 0, seaY + 30);
    sg.addColorStop(0, rgba('#3a3c8c', 0));
    sg.addColorStop(1, rgba('#3a3c8c', shade));
    ctx.fillStyle = sg;
    ctx.fillRect(0, seaY - 90, width, height - seaY + 90);
  }
}
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');

function bunting(ctx, [x0, y0], [x1, y1], time, k) {
  const C = ['#ff9fae', '#ffdc84', '#8fdccb', '#bda6f4'];
  const n = Math.round((x1 - x0) / 17);
  const at = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + 22 * 4 * u * (1 - u) + Math.sin(time * 1.1 + k + u * 4) * 1.6];
  ctx.strokeStyle = '#a88fb4';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) ctx.lineTo(...at(i / 12));
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const [x, y] = at((i + 0.5) / n);
    const s = Math.sin(time * 2.1 + i * 0.8 + k) * 2.4;
    ctx.fillStyle = C[(i + k) % 4];
    ctx.beginPath();
    ctx.moveTo(x - 5, y);
    ctx.lineTo(x + 5, y);
    ctx.quadraticCurveTo(x + 3.4 + s * 0.5, y + 7, x + s, y + 11);
    ctx.quadraticCurveTo(x - 3.4 + s * 0.5, y + 7, x - 5, y);
    ctx.fill();
  }
}
// one fold of it, painted once a colour: soft at its sides, brightest near its foot
const FOLDS = new Map();
function foldOf(c) {
  let cv = FOLDS.get(c);
  if (cv || typeof document === 'undefined') return cv;
  cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 128;
  const g = cv.getContext('2d');
  const v = g.createLinearGradient(0, 0, 0, 128);
  for (const [u, a] of [[0, 0], [0.35, 0.3], [0.7, 1], [0.84, 0.6], [1, 0]]) v.addColorStop(u, `rgba(${c},${a})`);
  g.fillStyle = v;
  g.fillRect(0, 0, 64, 128);
  g.globalCompositeOperation = 'destination-in';
  const s = g.createLinearGradient(0, 0, 64, 0);
  for (const [u, a] of [[0, 0], [0.2, 0.18], [0.36, 0.66], [0.5, 1], [0.64, 0.66], [0.8, 0.18], [1, 0]]) s.addColorStop(u, `rgba(0,0,0,${a})`);
  g.fillStyle = s;
  g.fillRect(0, 0, 64, 128);
  FOLDS.set(c, cv);
  return cv;
}
// The aurora: three soft curtains folding across the top of the sky.
function aurora(ctx, width, height, time, a) {
  if (a <= 0.02) return;
  const C = [['140,255,214', 0.42], ['170,180,255', 0.36], ['255,168,222', 0.3]];
  ctx.save();
  ctx.globalAlpha = a;
  C.forEach(([c, k], i) => {
    const y = height * (0.2 + i * 0.1);
    const h = height * (0.34 - i * 0.04);
    const cv = foldOf(c);
    if (!cv) return;
    const n = 16;
    const w = (width + 160) / n;
    for (let q = 0; q <= n; q++) {
      const u = q / n;
      const x = u * (width + 160) - 80 + Math.sin(time * 0.17 + q * 1.3 + i) * 12;
      const f = Math.sin(u * 6 + time * 0.22 + i * 2) + 0.5 * Math.sin(u * 13 - time * 0.31 + i);
      const tall = h * (0.85 + 0.25 * Math.sin(u * 11 + time * 0.4 + i));
      ctx.globalAlpha = a * k * (0.35 + 0.65 * Math.sin(u * 9 - time * 0.5 + i * 1.7) ** 2);
      ctx.drawImage(cv, x - w * 1.7, y + f * 20 - tall * 0.6, w * 3.4, tall);
    }
  });
  ctx.restore();
}
export const backPieces = () => [...BERGS.map(bergPiece), islandPiece(0), islandPiece(1), nearPiece(0), nearPiece(1), nearPiece(2)];


