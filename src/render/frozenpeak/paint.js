// Frozen Peak's paint box: the ice's colours as the day goes by up the mountain, and how a piece of it is cut.
import { poly, lin, rad, rgba, mixHex, clamp, ell, ribbon } from '../bossart/kit.js';
import { soft, curve, rng } from '../paintedprops.js';

export { rgba, mixHex, lin, rad, poly, ell, soft, curve, rng, ribbon, clamp };

// [height, light, body, shade, ink]: the morning at the sea, noon, the evening, the night
const DAY = [
  [2060, '#e6fbf4', '#a9e4dd', '#66bcc6', '#5b9aac'],
  [1700, '#e6f9fb', '#a2dcea', '#62acd0', '#5c8fb6'],
  [1420, '#eef6ff', '#b2d2f4', '#80a6e2', '#6785be'],
  [1260, '#fbf0fb', '#dccbf2', '#ab9ce0', '#7d74b6'],
  [1120, '#fff0e6', '#f3c9c4', '#cf95ba', '#93699f'],
  [860, '#ffe2d8', '#dfaacf', '#a07fc8', '#735ea8'],
  [600, '#d9d4fc', '#9f97e2', '#6e68c0', '#635fab'],
  [320, '#cfd2ff', '#8488dc', '#5558b4', '#5f5daa'],
];
// the ice's four tones at height y
export function tone(y) {
  if (y >= DAY[0][0]) return { hi: DAY[0][1], base: DAY[0][2], deep: DAY[0][3], ink: DAY[0][4] };
  for (let i = 1; i < DAY.length; i++) {
    const [y1, ...b] = DAY[i];
    const [y0, ...a] = DAY[i - 1];
    if (y >= y1) {
      const u = (y0 - y) / (y0 - y1);
      const m = a.map((c, k) => mixHex(c, b[k], u));
      return { hi: m[0], base: m[1], deep: m[2], ink: m[3] };
    }
  }
  const e = DAY.at(-1);
  return { hi: e[1], base: e[2], deep: e[3], ink: e[4] };
}
export const HOURS = DAY.map((d) => d[0]);

export const SNOW = '#ffffff';
export const FROST = '#eefaff';
export const PEACH = '#ffd2a0';
export const HONEY = '#ffc25c';
export const CORAL = '#f27f6c';
export const TEAL = '#3aa6b4';
export const LEMON = '#ffe27a';
export const MINT = '#8fe0bc';
export const ROSE = '#ff9db4';
export const NAVY = '#3f4f8e';
export const WOOD = ['#f0cfa0', '#d2a06c', '#9a6a4c'];

// a soft-cornered box
export const box = (x0, y0, x1, y1, r = 5) => {
  const q = Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2);
  const p = new Path2D();
  p.moveTo(x0 + q, y0);
  p.lineTo(x1 - q, y0);
  p.quadraticCurveTo(x1, y0, x1, y0 + q);
  p.lineTo(x1, y1 - q);
  p.quadraticCurveTo(x1, y1, x1 - q, y1);
  p.lineTo(x0 + q, y1);
  p.quadraticCurveTo(x0, y1, x0, y1 - q);
  p.lineTo(x0, y0 + q);
  p.quadraticCurveTo(x0, y0, x0 + q, y0);
  p.closePath();
  return p;
};
// a soft streak of light along a line
export const sheen = (P, clip, pts, w, c, o = {}) => P.band(clip, pts, (u) => w * Math.sin(Math.PI * clamp(u, 0.02, 0.98)), c, o);

// A shelf of ice from x0 to x1 with its top on y: rounded ends, a lower edge melted into soft lobes and stopped there,
// light gathered along its top and a quiet glint or two inside, and frost lying on it in low drifts. `melt`: how long
// its lobes are.
export function shelf(P, x0, x1, y, deep, { seed = 1, melt = 12, T = tone(y), frost = 1, end = 12 } = {}) {
  const r = rng(Math.round(seed * 97 + x0 + y * 3) + 11);
  const w = x1 - x0;
  const pts = [[x0, y + 2], [x0 + 6, y], [x0 + w * 0.3, y], [x0 + w * 0.7, y], [x1 - 6, y], [x1, y + 2], [x1 + 1, y + deep * 0.34], [x1 - end * 0.5, y + deep * 0.7]];
  const low = [];
  let x = x1 - end;
  while (x > x0 + end) {
    const u = (x - x0) / w;
    const belly = deep * (0.72 + 0.3 * Math.sin(Math.PI * u) + 0.1 * Math.sin(u * 9 + seed));
    if (r() < 0.3 && x > x0 + end + 18) {
      const l = melt * (0.6 + r() * 0.9);
      low.push([x, y + belly], [x - 4, y + belly + l * 0.8], [x - 8, y + belly + l], [x - 12, y + belly + l * 0.75], [x - 16, y + belly - 1]);
      x -= 30 + r() * 16;
    } else {
      low.push([x, y + belly]);
      x -= 18 + r() * 12;
    }
  }
  const body = curve([...pts, ...low, [x0 + end * 0.5, y + deep * 0.7], [x0 - 1, y + deep * 0.34]]);
  P.add(body, lin(0, y, 0, y + deep + melt, [[0, mixHex(T.hi, '#ffffff', 0.35)], [0.24, T.hi], [0.6, T.base], [1, mixHex(T.base, T.deep, 0.7)]]), true, { lc: T.ink, lw: 1.5 });
  // the cut's lower lip, darker, and light caught under its top
  P.band(body, [[x0 - 4, y + deep * 0.96], [x0 + w * 0.5, y + deep * 1.12], [x1 + 4, y + deep * 0.96]], deep * 0.22, rgba(T.deep, 0.34), { blur: 3 });
  for (let i = 0, n = Math.max(1, Math.round(w / 130)); i < n; i++) {
    const gx = x0 + (w * (i + 0.3 + r() * 0.4)) / n;
    const l = 12 + r() * 14;
    sheen(P, body, [[gx + l * 0.6, y + deep * 0.28], [gx, y + deep * 0.52], [gx - l * 0.5, y + deep * 0.86]], 2.2 + r() * 2, rgba('#ffffff', 0.5), { blur: 0.5 });
    if (r() < 0.7) for (let k = 0; k < 3; k++) P.detail(ell(gx + 16 + k * 5 + r() * 3, y + deep * (0.4 + k * 0.12), 1.3 - k * 0.25, 1.5 - k * 0.3), rgba('#ffffff', 0.5), { clip: body });
  }
  if (frost) drift(P, x0, x1, y, { seed, T, thick: 5 * frost });
  return body;
}
// Frost lying along a top from x0 to x1: low, uneven, thin at its ends, its top on the line itself.
export function drift(P, x0, x1, y, { seed = 1, T = tone(y), thick = 5 } = {}) {
  const r = rng(Math.round(seed * 31 + x0 * 7 + y) + 5);
  const up = [[x0 + 1, y + 1], [x0 + 8, y - 1.6], [(x0 + x1) / 2, y - 1.8], [x1 - 8, y - 1.6], [x1 - 1, y + 1]];
  const down = [];
  for (let x = x1 - 4; x > x0 + 4; x -= 12 + r() * 16) down.push([x, y + thick * (0.45 + r() * 0.95)]);
  const snow = curve([...up, ...down, [x0 + 3, y + thick * 0.5]]);
  P.detail(snow, lin(0, y - 2, 0, y + thick * 1.5, [[0, '#ffffff'], [0.55, '#fbfdff'], [1, mixHex(T.hi, '#ffffff', 0.4)]]));
  P.stroke([...down.map(([a, b]) => [a, b + 0.4])], rgba(T.deep, 0.22), 0.9);
}
// a soft round glint, drawn live
const DOTS = new Map();
// (a soft round light, painted once a colour and stamped; a colour that keeps changing is drawn as it is)
function dotOf(c) {
  let cv = DOTS.get(c);
  if (cv === undefined) {
    if (DOTS.size >= 40 || typeof document === 'undefined') return null;
    cv = document.createElement('canvas');
    cv.width = cv.height = 96;
    const g = cv.getContext('2d');
    const q = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [u, a] of [[0, 1], [0.15, 0.83], [0.3, 0.6], [0.5, 0.34], [0.7, 0.14], [0.86, 0.04], [1, 0]]) q.addColorStop(u, `rgba(${c},${a})`);
    g.fillStyle = q;
    g.fillRect(0, 0, 96, 96);
    DOTS.set(c, cv);
  }
  return cv;
}
export function glint(ctx, x, y, r, a, c = '255,255,255', ry = r) {
  if (a <= 0.01 || r <= 0) return;
  const cv = dotOf(c);
  if (cv) {
    const ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * Math.min(1, a);
    ctx.drawImage(cv, x - r, y - ry, r * 2, ry * 2);
    ctx.globalAlpha = ga;
    return;
  }
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${c},${a})`);
  g.addColorStop(0.3, `rgba(${c},${a * 0.6})`);
  g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
