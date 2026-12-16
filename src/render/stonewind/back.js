// Behind Windy Canyon: a wide clear day with no wind in it. The rock goes on like a sea, wave after wave that never broke,
// and the clouds, with nothing to hold them up, have come down and gone to sleep in the troughs. Hot-air balloons (they need
// no wind) go straight up and straight down. Soft and cool far off, warmer nearer by; nothing in it as strong as the front.
// Every piece has a night side too (`n`). Layers and how much each moves with you: layout.js BACK.
import { TAU, OWN, piece, poly, ell, cr, lin, rad, rgba, mixHex, ribbon, lerp, clamp } from '../bossart/kit.js';
import { cloudTower } from '../farkit.js';
import { SOCK, TEAL, GOLD, hash, rect, soft, smooth, both, glow, flow, sample, curl } from './paint.js';
import { BACK } from './layout.js';
import { phase } from '../phase.js';
import { toward } from '../livekit.js';

const F = BACK.map((b) => b.f);
const FAR = { lw: 0.01 };

const sky = (w, h) => piece(`sw:sky:${w}:${h}:far`, [0, 0, w, h], (P) => {
  P.detail(rect(0, 0, w, h), lin(0, 0, 0, h, [[0, '#6cc0ec'], [0.3, '#98dcee'], [0.54, '#ccf0e6'], [0.72, '#fff2d0'], [0.88, '#ffdcc0'], [1, '#ffccc0']]));
}, FAR);
const sun = () => piece('sw:sun:far', [-170, -170, 170, 170], (P) => {
  P.detail(ell(0, 0, 168, 168), rad(0, 0, 168, [[0, rgba('#fffbe0', 0.9)], [0.2, rgba('#fff2c0', 0.5)], [0.55, rgba('#ffeccc', 0.18)], [1, rgba('#fff0d0', 0)]]));
  P.detail(ell(0, 0, 22, 22), rad(-5, -6, 30, [[0, '#ffffff'], [0.7, '#fffbe2'], [1, '#ffefb8']]));
  // (here even the sun has a curl in it)
  P.stroke(Array.from({ length: 40 }, (_, i) => [Math.cos(i * 0.3) * (1 + i * 0.36), Math.sin(i * 0.3) * (1 + i * 0.36)]), rgba('#ffd890', 0.42), 1.8, { blur: 0.5 });
}, FAR);

// ---------- the clouds ----------
// [half as wide, how tall, its towers...] (farkit.js cloudTower): the big ones asleep between the waves, the small ones high up
const HEAPS = [
  [132, 74, [-0.44, 0.7, 0.3], [0.08, 1, 0.32], [0.56, 0.56, 0.3]],
  [104, 50, [-0.34, 1, 0.34], [0.4, 0.7, 0.34]],
  [150, 58, [-0.58, 0.62, 0.28], [-0.08, 0.84, 0.3], [0.44, 1, 0.3]],
  [46, 24, [-0.3, 0.8, 0.36], [0.24, 1, 0.36]],
  [60, 20, [-0.4, 0.7, 0.34], [0.12, 1, 0.34], [0.6, 0.5, 0.28]],
];
const heap = (k, n) => piece(`sw:heap:${k}:${n}:far`, [-HEAPS[k][0] * 1.3, -HEAPS[k][1] * 1.24, HEAPS[k][0] * 1.3, 16], (P) => {
  const thin = k > 2 ? 0.3 : 0.4;
  if (n) cloudTower(P, HEAPS[k], k + 3, { tones: ['#98a4e4', '#7c86d0', '#6068b4', '#4c52a0'], shade: '48,48,124', light: '200,212,255', thin, dark: 0.2, lit: 0.34 });
  else cloudTower(P, HEAPS[k], k + 3, { tones: ['#ffffff', '#fffaf4', '#fbe8ee', '#e6dcf6'], shade: '176,168,226', light: '255,252,240', thin, dark: k > 2 ? 0.05 : 0.07, lit: 0.6 });
}, FAR);
// a long wisp, combed out by the last wind there was
const wisp = (k) => piece(`sw:wisp:${k}:far`, [-130, -20, 150, 20], (P) => {
  for (const [x, y, w, t] of [[-20, 2, 96, 4.2], [34, -5, 66, 3], [-54, 9, 44, 2.2]]) {
    const end = [x + w, y - 4];
    const tip = Array.from({ length: 8 }, (_, i) => [end[0] + Math.sin(i * 0.6) * (8 - i * 0.6), end[1] - 8 + Math.cos(i * 0.6) * (8 - i * 0.6)]);
    P.detail(poly(ribbon([[x - w, y + 2], [x - w * 0.3, y - 2 - k], [x + w * 0.4, y + 1], ...(t > 4 ? [end, ...tip] : [end])], (u) => t * Math.sin(Math.PI * clamp(u, 0.02, 0.98)) ** 0.8, { n: 6 })), rgba('#ffffff', 0.72), { blur: 1.3 });
  }
}, FAR);

// hot-air balloons: each a striped one of its own shape. (0, 0) under the basket
const BALLOONS = [[SOCK, 15], [TEAL, 13], [GOLD, 16]];
const balloon = (n) => piece(`sw:balloon:${n}:far`, [-34, -92, 34, 4], (P) => {
  const [C, r] = BALLOONS[n];
  const far = (c) => mixHex(c, '#e4ecf4', 0.24);
  for (const s of [-1, 1]) P.stroke([[s * 4, -8], [s * r * 0.46, -32]], far('#b08c94'), 0.9);
  const R = r * 1.75;
  const b = P.add(smooth([[-5, -28], [-R * 0.74, -44], [-R, -62], [-R * 0.62, -80], [0, -86], [R * 0.62, -80], [R, -62], [R * 0.74, -44], [5, -28]], 6), far(C[0]));
  for (const [a, c] of [[-0.82, 1], [-0.26, 1], [0.36, 2]]) {
    const q = (u) => cr([[u * 5, -27], [u * R * 0.8, -44], [u * R, -62], [u * R * 0.66, -80], [0, -87]], false, 6);
    P.detail(poly([...q(a), ...q(a + 0.3).reverse()]), far(C[c]), { clip: b });
  }
  P.stroke(cr([[R * 0.96, -60], [R * 0.7, -44], [2, -26]], false, 6), rgba('#8c74bc', 0.34), 11, { clip: b, blur: 3 });
  P.detail(ell(-R * 0.42, -70, R * 0.34, 8, -0.7), rgba('#ffffff', 0.8), { clip: b, blur: 2 });
  // a ruffle where the silk is gathered, and the basket
  P.add(soft(-6.4, -31, 12.8, 4.4, 2), far(C[1]));
  P.add(soft(-5.4, -9, 10.8, 10, 3), lin(0, -9, 0, 1, [[0, far('#f2d0a2')], [1, far('#d4a478')]]));
  P.stroke([[-5.4, -8.4], [5.4, -8.4]], far('#fff0d4'), 2);
}, { out: OWN, lw: 1.3 });

// ---------- the stone sea ----------
// One wave of it: a long back up from the left, a crest that curls over to the right, a hollow face, and a skirt that runs
// out flat into the next trough (`dir` -1 the other way). (x, y) the foot of its curl.
function breaker(P, x, y, s, dir, C, seed, { depth = 260, dark }) {
  const q = (u, v) => [x + dir * u * s, y + v * s];
  const r = 29 * s;
  const [c0, c1] = [q(-6, 0)[0], q(0, -68)[1]];
  const [cO, cI] = curl(c0, c1, r, { dir, turns: 1.3, w0: r * 0.62, gap: r * 0.2, n: 44 });
  const O = [...sample([[q(-540, 0)[0], y + depth], q(-390, 84), q(-280, 34), q(-196, 6), q(-132, -34), q(-78, -76), q(-36, -95), [c0, c1 - r]], 56), ...cO];
  const I = [...sample([[q(420, 0)[0], y + depth], q(300, 74), q(206, 34), q(124, 12), q(66, -8), q(26, -32), q(2, -62), [c0, c1 - r * 0.38]], 56), ...cI];
  flow(P, O, I, { beds: C, seed, n: 7, line: false, crust: 1.1 * s, shade: 0.8, wob: 0.014, base: C[0][0], dark });
}
// each layer's own rock: far off it's nearly the colour of the air
const bedsOf = (cols) => cols.map((c, k) => [c, [1.2, 0.5, 1, 0.8, 0.36, 1.1, 0.7][k % 7]]);
const SEAS = {
  far: { w: 760, h: 300, waves: [[150, 0, 0.62, 1], [430, 8, 0.8, -1], [660, 4, 0.66, 1]], C: bedsOf(['#dcd6f4', '#f0ecfa', '#d4cef0', '#e8def6', '#f6f0fa', '#ccc8ee', '#e2d6f2']), dark: '#a098d8', foot: '#f4ecf8' },
  mid: { w: 900, h: 380, waves: [[210, 6, 1.06, 1], [640, 0, 1.3, 1], [880, 26, 0.9, -1]], C: bedsOf(['#f0cce0', '#fce8ea', '#e6bcdc', '#f6d6e0', '#fff0ea', '#e2b6da', '#f2cada']), dark: '#b884cc', foot: '#fbe2e8' },
  near: { w: 2 * 560, h: 420, waves: [[330, 10, 1.44, 1], [880, 0, 1.22, -1]], C: bedsOf(['#fcd0cc', '#ffeadf', '#f6c0c8', '#fddace', '#fff2e6', '#f0b6c8', '#fac8cc']), dark: '#cc78b0', foot: '#fcd0cc' },
};
const sea = (key, n) => piece(`sw:sea:${key}:${n}:far`, [0, -190, SEAS[key].w, SEAS[key].h - 190], (P) => {
  const { w, h, waves, C, dark, foot } = SEAS[key];
  for (const [x, y, s, d] of [...waves].sort((a, b) => a[1] - b[1])) for (const o of [-w, 0, w]) if (x + o > -560 * s && x + o < w + 560 * s) breaker(P, x + o, y, s, d, C, 1 + (x % 5) * 0.3, { dark });
  // the air lying in the troughs
  P.detail(rect(-2, -60, w + 4, h), lin(0, -60, 0, 130, [[0, rgba(foot, 0)], [1, rgba(foot, 0.92)]]), { comp: 'source-atop' });
  if (n) P.detail(rect(-2, -190, w + 4, h), lin(0, -190, 0, 160, [[0, rgba('#3c4494', 0.62)], [1, rgba('#4c4c9c', key === 'near' ? 0.62 : 0.72)]]), { comp: 'source-atop' });
}, FAR);

const STARS = Array.from({ length: 80 }, (_, k) => [hash(k * 1.7), hash(k * 3.1), 0.5 + 0.8 * hash(k * 5.3), hash(k * 7.1) * TAU]);
// Where the clouds have come to rest: [layer they lie behind, which, along the tile, how high over its line, size]
const ASLEEP = {
  far: { w: 2 * 590, list: [[0, 130, 6, 1], [2, 520, 2, 0.9], [1, 900, 8, 1]] },
  mid: { w: 2 * 660, list: [[2, 60, 34, 0.96], [1, 470, 30, 1.05], [0, 950, 40, 0.94]] },
  near: { w: 2 * 750, list: [[1, 620, 34, 1.3], [2, 2 * 620, 46, 1.1]] },
};
// and the few still up there, high over the top of the canyon
const HIGH = [['w', 0, 120, 44, 1], ['h', 3, 330, 96, 1], ['h', 4, 610, 38, 1], ['w', 1, 800, 108, 0.8], ['h', 3, 990, 60, 0.8]];
const HIGHW = 2 * 580;

const mod = (v, n) => ((v % n) + n) % n;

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
  // when the wind is back every cloud gets up and goes off, in one long easy stream
  const drift = phase(map, 'stonewind:clouds', time, 26 * wind);
  const day = (pc, x, y, s, a = 1) => {
    const put2 = (n, al) => {
      if (al < 0.01) return;
      ctx.save();
      ctx.globalAlpha *= al;
      put(pc(n), x, y, s);
      ctx.restore();
    };
    put2(0, a * (night > 0.98 ? 0 : 1));
    if (night > 0.02) put2(1, a * night);
  };
  for (const [what, k, hx, hy, s] of HIGH) {
    const span = Math.max(HIGHW, width + 300);
    const x = mod(hx - cam.x * F[0] * 2 + drift * 0.8, span) - 150;
    const y = hy + rise * F[0] * 1.6 + 1.5 * Math.sin(time * 0.4 + hx);
    if (what === 'w') {
      ctx.save();
      ctx.globalAlpha *= 1 - 0.7 * night;
      put(wisp(k), x, y, s);
      ctx.restore();
    } else day((n) => heap(k, n), x, y, s);
  }
  // a tiled stretch of stone sea
  const lay = (key, y, f) => {
    const w = SEAS[key].w;
    const x0 = -((((cam.x * f) % w) + w) % w);
    for (let x = x0; x < width; x += w) {
      if (night < 0.98) put(sea(key, 0), x, y);
      if (night > 0.02) {
        ctx.save();
        ctx.globalAlpha *= night;
        put(sea(key, 1), x, y);
        ctx.restore();
      }
    }
  };
  // the clouds asleep behind it, breathing; they get up with the wind
  const sleep = (key, y, f) => {
    const { w, list } = ASLEEP[key];
    list.forEach(([k, hx, up, s], i) => {
      const span = Math.max(w, width + 420);
      const x = mod(hx - cam.x * f * 0.8 + drift * (0.4 + f * 3), span) - 210;
      const br = 1 + 0.012 * Math.sin(time * 0.6 + i * 2 + w);
      ctx.save();
      ctx.translate(x, y - up * 0.6 + 10 - 46 * wind);
      ctx.scale(2 - br, br);
      day((n) => heap(k, n), 0, 0, s);
      ctx.restore();
    });
  };
  sleep('far', height * 0.6 + rise * F[1], F[1]);
  lay('far', height * 0.6 + rise * F[1], F[1]);
  // the balloons: straight up, a rest, straight down
  for (let k = 0; k < 3; k++) {
    const span = width + 260;
    const x = ((((90 + [0, 230, 640][k] - cam.x * F[1] * (1 + 0.12 * k) + drift * 0.5) % span) + span) % span) - 120;
    const u = Math.sin(time * (0.11 + 0.02 * k) + k * 1.9);
    const s = [0.95, 0.6, 0.78][k];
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
  sleep('mid', m, F[2]);
  lay('mid', m, F[2]);
  // the hours slide over it: one long soft patch of sun after another
  if (night < 0.9) for (let k = 0; k < 3; k++) {
    const span = width + 520;
    const x = ((((k * 390 + time * 9 - cam.x * F[2]) % span) + span) % span) - 260;
    glow(ctx, x, m + 44, 170, '#fff6cc', 0.34 * (1 - night), 58);
  }
  sleep('near', height * 0.95 + rise * F[3], F[3]);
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
  // the moon shows through the night's shade wherever there's no rock in front of it
  const [wx, wy] = [sx + cam.x, sy + cam.y];
  const rock = (x0, x1, top) => wx > x0 - 26 && wx < x1 + 26 && wy > top - 34;
  const hid = [L.SWIRL && [L.SWIRL.x - L.SWIRL.r, L.WIDTH, L.BACK.y], ...[L.CREST, ...L.DEVILS, ...L.BANDS, ...L.CLOUDS].filter(Boolean).map((p) => [p.x - 10, p.x + p.w + 80, p.y])].some((q) => q && rock(...q));
  const seen = toward(map, 'moon', hid ? 0 : 1, time, 2.5);
  map.skyLights = night > 0.02 && seen > 0.02 ? [{ x: sx, y: sy, r: 24 * seen, hole: 1.15, glow: false }] : null;
}
