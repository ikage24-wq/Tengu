// Mossy Woods' far view (layout.js BACK), far to near: sun coming down through leaves you never see the top of, trees as wide
// as houses gone pale in the mist, nearer ones with beards of moss (one of them falling too, in its neighbour's arms), and
// the mossy bank with its ferns behind the path. Everything in it is soft, slow and paler than the path, and every piece has
// a night side (`n`). Each layer is one long painting that joins its own start.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp } from '../bossart/kit.js';
import { crown } from '../farkit.js';
import { phase } from '../phase.js';
import { dot } from '../livekit.js';
import { hash, rect, both, glow } from './paint.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
const FAR = { lw: 0.01 };
const mod = (v, n) => ((v % n) + n) % n;
// a line that comes round to where it began: `waves` [height, how many in `w`, where it starts]
const roll = (w, waves) => (x) => waves.reduce((s, [a, k, p]) => s + a * Math.sin((x / w) * TAU * k + p), 0);
const runOf = (w, f, step = 12) => Array.from({ length: Math.round((w + 48) / step) + 1 }, (_, i) => [-24 + i * step, f(-24 + i * step)]);
// the night laid over a finished piece
const nightfall = (P, [x0, y0, x1, y1], a, b, ka, kb) => P.detail(rect(x0, y0, x1 - x0, y1 - y0), lin(0, y0, 0, y1, [[0, rgba(a, ka)], [1, rgba(b, kb)]]), { comp: 'source-atop' });

const sky = (w) => piece(`sm:sky:${w}:far`, [0, 0, w, 360], (P) => {
  P.detail(rect(0, 0, w, 360), lin(0, 0, 0, 360, [[0, '#fff8d2'], [0.3, '#eff5cf'], [0.62, '#cfe8d0'], [1, '#b4dccb']]));
  P.detail(ell(w * 0.3, 0, w * 0.6, 220), rad(w * 0.3, 0, w * 0.6, [[0, rgba('#fffef0', 0.95)], [1, rgba('#fffef0', 0)]]));
}, FAR);
// one shaft of sun, leaning down to the right
const beam = () => piece('sm:beam:far', [-40, -30, 260, 360], (P) => {
  P.detail(poly([[10, -60], [52, -60], [200, 350], [104, 350]]), lin(0, -20, 0, 340, [[0, rgba('#fff9d4', 0.9)], [0.5, rgba('#fff9d4', 0.5)], [1, rgba('#fff9d4', 0)]]), { blur: 13 });
}, FAR);

// ---------- a tree, far off ----------
// Its foot spreading at (x, foot), going up out of sight; light down its west side, shade down its east; no holes in it.
function bole(P, x, w, C, { top = -400, foot = 60, lean = 0, seed = 1, ridges = 3, blur = 0 } = {}) {
  const l = cr([[x - w * 1.5, foot + 26], [x - w * 0.86, foot - 16], [x - w * 0.58, foot - 78], [x - w * 0.47 + lean * 0.3, foot - 190], [x - w * 0.43 + lean, top]], false, 8);
  const r = cr([[x + w * 0.43 + lean, top], [x + w * 0.48 + lean * 0.3, foot - 190], [x + w * 0.6, foot - 70], [x + w * 0.92, foot - 12], [x + w * 1.6, foot + 26]], false, 8);
  const b = P.detail(poly([...l, ...r]), lin(x - w * 0.6, 0, x + w * 0.6, 0, [[0, C[1]], [0.24, C[0]], [0.6, C[1]], [1, C[2]]]), blur ? { blur } : {});
  P.stroke(r, rgba(C[2], 0.5), w * 0.4, { clip: b, blur: w * 0.12 });
  P.stroke(l.map(([a, c]) => [a + 3, c]), rgba('#fbfbdc', 0.5), 5, { clip: b, blur: 2.4 });
  for (let i = 0; i < ridges; i++) {
    const u = (i + 0.7) / (ridges + 0.4) - 0.5;
    const c = cr([[x + u * w * 0.7 + lean, top], [x + u * w * 0.8 + lean * 0.3, foot - 190], [x + u * w * 1.05 + 4 * hash(seed + i), foot - 80], [x + u * w * 2.1, foot + 20]], false, 8);
    P.stroke(c, rgba(C[2], 0.34), 7, { clip: b, blur: 3 });
    P.stroke(c.map(([a, d]) => [a + 6, d]), rgba(C[0], 0.5), 4, { clip: b, blur: 2 });
  }
  return b;
}
// an arm of one, its light on top
function arm(P, l, w, C, o = {}) {
  const b = P.detail(poly(ribbon(l, (u) => w * (1 - 0.8 * u), { n: 9 })), C[1], o);
  P.stroke(cr(l, false, 9).map(([x, y]) => [x, y - w * 0.2]), rgba(C[0], 0.8), w * 0.3, { clip: b, blur: w * 0.1 });
  P.stroke(cr(l, false, 9).map(([x, y]) => [x, y + w * 0.3]), rgba(C[2], 0.4), w * 0.3, { clip: b, blur: w * 0.12 });
  return b;
}
// moss lying along one, hanging in long soft tongues
function shawl(P, l, deep, C, seed) {
  const c = cr(l, false, 10);
  const n = c.length - 1;
  const lo = c.map(([x, y], i) => { const u = i / n; const e = Math.min(1, u * 4, (1 - u) * 4); return [x, y + deep * e * e * (3 - 2 * e) * (0.5 + 0.2 * Math.sin(u * 19 + seed) + 0.4 * Math.max(0, Math.sin(u * 11 + seed * 2)) ** 2)]; });
  const ys = [...c, ...lo].map((p) => p[1]);
  const b = P.detail(poly([...c.map(([x, y]) => [x, y - 2]), ...cr(lo, false, 2).reverse()]), lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, C[0]], [0.5, C[1]], [1, C[2]]]));
  P.stroke(c, rgba('#fbfbd4', 0.6), 4, { clip: b, blur: 1.6 });
}
// the top of an arm, from `u0` to `u1` along it
const topOf = (l, w, u0, u1) => { const c = cr(l, false, 9); const n = c.length - 1; const out = []; for (let i = Math.round(u0 * n); i <= Math.round(u1 * n); i += 3) { const [a, b] = [c[Math.max(0, i - 1)], c[Math.min(n, i + 1)]]; const q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const s = b[0] > a[0] ? 1 : -1; const h = (w * (1 - 0.8 * (i / n))) / 2; out.push([c[i][0] + (s * (b[1] - a[1]) * h) / q, c[i][1] - (s * (b[0] - a[0]) * h) / q]); } return s0(out); };
const s0 = (l) => (l[0][0] > l.at(-1)[0] ? l.reverse() : l);
// a hump of ground all the way along, its light on top
function ground(P, w, f, y1, C, seed) {
  const line = runOf(w, f);
  const g = P.detail(poly([...line, [w + 24, y1], [-24, y1]]), lin(0, -20, 0, y1, [[0, C[0]], [0.4, C[1]], [1, C[2]]]));
  P.stroke(line.map(([x, y]) => [x, y + 2.6]), rgba('#fbfbd0', 0.55), 6, { clip: g, blur: 2 });
  for (let k = 0; k < 2; k++) {
    const q = roll(w, [[7, 2 + k, seed + k * 2.2], [4, 5, seed + k]]);
    const l = runOf(w, (x) => 24 + k * 30 + q(x));
    const b = P.detail(poly([...l, [w + 24, y1], [-24, y1]]), rgba(C[2], 0.3), { clip: g });
    P.stroke(l.map(([x, y]) => [x, y + 2]), rgba(C[0], 0.4), 6, { clip: b, blur: 2.6 });
  }
  return g;
}

// ---------- the farthest trees ----------
const FW = 2 * 480;
const PALE = ['#e6f2d6', '#cbe5cf', '#afd5c8'];
const FTOP = -330;
const FLAND = roll(FW, [[6, 2, 1], [3, 5, 0.4]]);
const farwood = (n) => piece(`sm:farwood:${n}:far`, [0, FTOP, FW, 150], (P) => {
  for (const o of [-FW, 0, FW]) {
    for (const [x, w, lean] of [[40, 34, -6], [262, 26, 8], [470, 38, 4], [700, 28, -8], [856, 24, 5]]) bole(P, x + o, w, PALE.map((c) => mixHex(c, '#dcefd6', 0.45)), { top: FTOP - 20, foot: 24, lean, ridges: 1, blur: 1.4 });
    for (const [x, w, lean, s] of [[150, 66, 8, 1], [590, 78, -10, 2]]) {
      arm(P, [[x + o, -150], [x + o + 60, -214], [x + o + 130, -250], [x + o + 190, -300]], 26, PALE, { blur: 0.8 });
      arm(P, [[x + o, -120], [x + o - 50, -190], [x + o - 96, -240], [x + o - 120, -320]], 24, PALE, { blur: 0.8 });
      bole(P, x + o, w, PALE, { top: FTOP - 20, foot: 34, lean, seed: s, ridges: 3, blur: 0.8 });
    }
    // leaves up at the top of them, all run together
    for (const [x, y, rx, ry] of [[60, -318, 150, 26], [300, -330, 130, 22], [520, -312, 170, 30], [800, -326, 150, 24]]) crown(P, x + o, y, rx, ry, 44, 17, ['#eef6cf', '#cfe8c4', '#aed8bf'], x, { shade: '#8cc4b4', gloss: 0.3 });
    for (const [x, rx] of [[330, 46], [760, 56], [940, 40]]) crown(P, x + o, FLAND(x) - 4, rx, 12, 11, 12, ['#e4f2cc', '#c2e2c4', '#a8d4c0'], x, { shade: '#8cc4b4', gloss: 0.3 });
  }
  ground(P, FW, FLAND, 150, ['#dff0cc', '#c0e0c6', '#aed8c8'], 1);
  // (their feet in the mist)
  P.detail(rect(-2, -90, FW + 4, 240), lin(0, -80, 0, 50, [[0, rgba('#e6f3da', 0)], [1, rgba('#e6f3da', 0.86)]]), { comp: 'source-atop' });
  if (n) nightfall(P, [-2, FTOP, FW + 2, 150], '#24407a', '#3c7290', 0.7, 0.66);
}, FAR);

// ---------- the nearer trees ----------
const MW = 2 * 590;
const MTOP = -380;
const WOOD = ['#c6dcb4', '#98c0a6', '#6f9f98'];
const PILE = ['#dcecaa', '#aed290', '#7cb08c'];
const MLAND = roll(MW, [[9, 2, 0.4], [5, 3, 2], [2, 7, 1]]);
const ARMS = { west: [[170, -130], [250, -190], [340, -206], [420, -250]], hug: [[806, -70], [730, -120], [668, -116], [632, -78]], east: [[812, -180], [900, -232], [2 * 510, -236], [2 * 548, -268]] };
const midwood = (n) => piece(`sm:midwood:${n}:mid`, [0, MTOP, MW, 190], (P) => {
  for (const o of [-MW, 0, MW]) {
    const X = (l) => l.map(([x, y]) => [x + o, y]);
    for (const [x, w, lean, s] of [[430, 46, 10, 3], [2 * 548, 42, -8, 5]]) {
      bole(P, x + o, w, WOOD.map((c) => mixHex(c, '#cfe6c8', 0.34)), { top: MTOP - 20, foot: 40, lean, seed: s, ridges: 2 });
    }
    // one that's on its way down as well, caught by the next
    const fall = X([[500, 70], [590, -18], [716, -144], [850, -276], [940, -370]]);
    const f = P.detail(poly(ribbon(fall, (u) => 50 * (1 - 0.4 * u), { n: 9 })), lin(500 + o, 90, 560 + o, 150, [[0, WOOD[0]], [1, WOOD[2]]]));
    P.stroke(cr(fall, false, 9).map(([x, y]) => [x + 9, y + 12]), rgba(WOOD[2], 0.5), 12, { clip: f, blur: 4 });
    P.stroke(cr(fall, false, 9).map(([x, y]) => [x - 2, y - 1]), rgba(WOOD[2], 0.3), 5, { clip: f, blur: 2 });
    shawl(P, X([[520, 24], [578, -32], [664, -116], [740, -192], [820, -272]]), 26, PILE, 2);
    for (const [x, w, lean, s, a] of [[160, 84, -8, 1, ARMS.west], [812, 92, 8, 2, ARMS.hug]]) {
      arm(P, X(a), 36, WOOD);
      shawl(P, X(topOf(a, 36, s === 1 ? 0.3 : 0.2, 0.92)), 26, PILE, s * 5);
      if (s === 2) { arm(P, X(ARMS.east), 34, WOOD); shawl(P, X(topOf(ARMS.east, 34, 0.3, 0.92)), 26, PILE, 8); }
      bole(P, x + o, w, WOOD, { top: MTOP - 20, foot: 46, lean, seed: s, ridges: 3 });
      // moss lying over its roots, and up the side the rain comes from
      shawl(P, X([[x - w * 1.3, 50], [x - w * 0.84, 22], [x - w * 0.64, -20], [x - w * 0.5, -74]]), 30, PILE, s + 3);
    }
    for (const [x, y, rx, ry] of [[40, -356, 190, 34], [420, -378, 200, 28], [800, -352, 220, 36], [2 * 560, -376, 170, 28]]) crown(P, x + o, y, rx, ry, 60, 19, ['#d8ecb0', '#acd4a0', '#82b898'], x, { shade: '#5c988c', gloss: 0.34 });
    for (const [x, rx, ry] of [[296, 54, 15], [640, 46, 13], [980, 66, 17]]) crown(P, x + o, MLAND(x) + 26, rx, ry, 13, 14, ['#d0e6a8', '#a2cc98', '#7cb292'], x + 1, { shade: '#5c988c', gloss: 0.34 });
  }
  const l = runOf(MW, (x) => MLAND(x) + 34);
  const g = P.detail(poly([...l, [MW + 24, 190], [-24, 190]]), lin(0, 20, 0, 150, [[0, '#bcdc9c'], [0.4, '#92c498'], [1, '#78b09a']]));
  P.stroke(l.map(([x, y]) => [x, y + 2.6]), rgba('#fbfbd0', 0.55), 6, { clip: g, blur: 2 });
  P.detail(rect(-2, -60, MW + 4, 250), lin(0, -40, 0, 110, [[0, rgba('#d6eccc', 0)], [1, rgba('#d6eccc', 0.6)]]), { comp: 'source-atop' });
  if (n) nightfall(P, [-2, MTOP, MW + 2, 190], '#1e3468', '#2c5e7c', 0.74, 0.7);
}, FAR);
// where long beards hang from them: [x, y, length]
const BEARDS = [[286, -200, 92], [362, -214, 66], [688, -112, 74], [944, -238, 104], [2 * 518, -240, 70]];
const farbeard = (l, n) => piece(`sm:farbeard:${l}:${n}:mid`, [-16, -8, 16, l + 8], (P) => {
  for (let k = 0; k < 7; k++) {
    const u = (k * 3) % 7;
    const x = -9 + u * 3;
    const m = l * (1 - 0.07 * (u - 3) ** 2) * (0.8 + 0.2 * hash(k + l));
    const s = 2.2 * Math.sin(l + k);
    P.detail(poly(ribbon([[x, -6], [x * 0.9 + s, m * 0.4], [x * 0.5 - s * 0.5, m * 0.74], [x * 0.2, m]], (v) => 6 * (1 - 0.92 * v), { n: 7 })), lin(0, -6, 0, l, [[0, rgba('#aed290', 0)], [0.16, '#a4cc90'], [1, k % 2 ? '#c4dea0' : '#a8ce98']]), { blur: 0.4 });
  }
  if (n) nightfall(P, [-16, -8, 16, l + 8], '#24406e', '#2c5474', 0.74, 0.7);
}, FAR);

// ---------- the bank behind the path ----------
const BW = 2 * 420;
const BANK = roll(BW, [[15, 2, 0.4], [8, 3, 2.1], [3, 7, 1]]);
const NEAR = ['#c4dc8c', '#92c084', '#68a284'];
const bank = (n) => piece(`sm:bank:${n}:mid`, [0, -80, BW, 340], (P) => {
  for (const [x, rx, ry] of [[120, 40, 12], [590, 34, 10], [690, 46, 13]]) crown(P, x, BANK(x) + 4, rx, ry, 13, 12, ['#d8ea9c', '#acd088', '#7cb084'], x, { shade: '#4e8c7c', gloss: 0.36 });
  ground(P, BW, BANK, 340, NEAR, 2);
  if (n) nightfall(P, [-2, -80, BW + 2, 340], '#143a62', '#124a64', 0.78, 0.78);
}, FAR);
// A clump of ferns: fronds arching out of one heart, each leaflet a soft blade. (0, 0) its foot.
const fern = (k, n) => piece(`sm:fern:${k}:${n}:mid`, [-74, -84, 74, 12], (P) => {
  const all = [[-0.2, 70], [0.34, 66], [-0.62, 64], [0.78, 62], [-1.04, 52], [1.16, 50]].map(([a, l], i) => [a + 0.1 * (hash(k * 5 + i) - 0.5), l * (0.9 + 0.16 * hash(k * 3 + i)), i]);
  for (const [a, l, i] of all.reverse()) {
    const c = cr([[0, 6], [Math.sin(a) * l * 0.5, -Math.cos(a) * l * 0.62], [Math.sin(a * 1.25) * l * 0.92, -Math.cos(a * 1.2) * l * 0.92], [Math.sin(a * 1.4 + 0.12 * Math.sign(a)) * l * 1.12, -Math.cos(a * 1.4) * l * 0.86]], false, 9);
    const m = c.length - 1;
    const tone = i % 2 ? ['#b8d890', '#7cb488'] : ['#cfe49a', '#90c088'];
    for (let j = 3; j <= m; j++) {
      const u = j / m;
      const [dx, dy] = [c[j][0] - c[j - 1][0], c[j][1] - c[j - 1][1]];
      const q = Math.hypot(dx, dy) || 1;
      const s = l * 0.25 * Math.sin(Math.PI * (0.16 + 0.82 * u)) + 1.4;
      for (const d of [-1, 1]) {
        const e = [c[j][0] + (-dy / q) * d * s + (dx / q) * s * 0.62, c[j][1] + (dx / q) * d * s + (dy / q) * s * 0.62];
        P.detail(poly(ribbon([c[j], [(c[j][0] + e[0]) / 2 + (dx / q) * 0.8, (c[j][1] + e[1]) / 2 + (dy / q) * 0.8], e], (v) => 4 * (1 - 0.8 * v), { n: 3 })), mixHex(d < 0 ? tone[0] : mixHex(tone[0], tone[1], 0.5), tone[1], 0.6 * (1 - u)));
      }
    }
    P.stroke(c, rgba('#6ca480', 0.8), 1.6);
  }
  if (n) nightfall(P, [-74, -84, 74, 12], '#1e386a', '#1c4666', 0.74, 0.74);
}, FAR);
const FERNS = [[30, 0, 1], [232, 1, 0.86], [340, 2, 1.06], [470, 0, 0.8], [780, 1, 1.02]];

const slowleaf = (k) => piece(`sm:slowleaf:${k}:mid`, [-12, -8, 12, 8], (P) => {
  const C = [['#f0f6b8', '#c0dc88'], ['#ffe4a8', '#f0bc7c'], ['#d8eeb0', '#98c890']][k];
  const b = P.detail(poly(cr([[-10, 0], [-3, -4.6], [5, -3.8], [10, 0], [4, 4.2], [-4, 4.2]], true, 5)), lin(0, -5, 0, 5, [[0, C[0]], [1, C[1]]]));
  P.stroke([[-9, 0], [9, 0]], rgba('#fffce0', 0.6), 1, { clip: b });
}, FAR);

const MOTES = Array.from({ length: 14 }, (_, k) => [hash(k * 3.1), hash(k * 5.7), k]);
export function drawFar(ctx, cam, width, height, time, map, L, wind = 0) {
  const night = map.night ?? 0;
  const rise = L.H - height - cam.y; // how far the camera has climbed
  const put = (pc, x, y, s = 1, sy = s, r = 0) => {
    ctx.save();
    ctx.translate(x, y);
    if (r) ctx.rotate(r);
    if (s !== 1 || sy !== 1) ctx.scale(s, sy);
    both(ctx, pc);
    ctx.restore();
  };
  // a piece by day, the same by night laid over it as the night comes on
  const lit = (pc, ...r) => {
    if (night < 0.98) put(pc(0), ...r);
    if (night > 0.02) {
      ctx.save();
      ctx.globalAlpha *= night;
      put(pc(1), ...r);
      ctx.restore();
    }
  };
  const tiled = (w, f, go) => { for (let x = -mod(cam.x * f, w); x < width; x += w) go(x); };
  put(sky(Math.ceil(width)), 0, 0, 1, height / 360);
  if (night > 0.01) {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, `rgba(46,84,146,${0.74 * night})`);
    g.addColorStop(0.6, `rgba(52,108,146,${0.7 * night})`);
    g.addColorStop(1, `rgba(56,116,140,${0.66 * night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    glow(ctx, width * 0.3, -10, 240, '#cfe4ff', 0.5 * night, 170);
  }
  // bands of mist, going by slower than you'd walk
  const mist = (seed, y, h, a, c, speed) => {
    const go = phase(map, `slowmoss:mist${seed}`, time, speed * (1 + 2.4 * wind));
    for (let k = 0; k < 4; k++) {
      const w = 300 + 120 * hash(seed + k);
      const x = mod(k * 270 + seed * 60 + go - cam.x * 0.08, width + w * 2) - w;
      glow(ctx, x, y + 12 * Math.sin(time * 0.12 + k * 2), w, night > 0.5 ? '#8cc0d8' : c, a * (1 - 0.6 * night), h);
    }
  };
  // ---- the farthest trees ----
  tiled(FW, F[1], (x) => lit(farwood, x, 246 + rise * F[1]));
  mist(1, 214 + rise * 0.05, 46, 0.5, '#fbfde6', 7);
  // the sun, in shafts: each comes and goes, and wanders a little over the minutes
  for (let k = 0; k < 5; k++) {
    const b = 0.5 + 0.5 * Math.sin(time * 0.21 + k * 1.9);
    ctx.save();
    ctx.globalAlpha *= (0.16 + 0.3 * b) * (1 - 0.7 * night);
    put(beam(), mod(k * 167 + 26 * Math.sin(time * 0.07 + k) - cam.x * 0.09, width + 300) - 180, 0, 0.8 + 0.7 * hash(k * 2.7), height / 340);
    ctx.restore();
  }
  // ---- the nearer trees ----
  {
    const y = 246 + rise * F[2];
    tiled(MW, F[2], (x) => {
      lit(midwood, x, y);
      BEARDS.forEach(([bx, by, l], i) => {
        if (x + bx < -60 || x + bx > width + 60) return;
        const p = phase(map, `slowmoss:far${i}`, time, 0.5 + 1.6 * wind);
        lit((n) => farbeard(l, n), x + bx, y + by, 1, 1, 0.045 * Math.sin(p + i * 1.7) - 0.16 * wind);
        // a bead of water off the end of it, every so often
        const u = mod(time * 0.13 + hash(i * 3), 1);
        if (u > 0.6) { const v = (u - 0.6) / 0.4; const yy = y + by + l + 2 + (v > 0.4 ? 150 * ((v - 0.4) / 0.6) ** 2 : 0); dot(ctx, x + bx + 4 * wind, yy, 1.3, 2, rgba('#fbfff4', 0.8 * (1 - v * 0.7))); }
      });
    });
  }
  mist(2, 268 + rise * 0.13, 36, 0.42, '#f2f9e0', 11);
  // big leaves coming down, in no hurry at all
  for (let k = 0; k < 6; k++) {
    const s0 = 0.018 + 0.012 * hash(k);
    const u = mod(time * s0 + hash(k * 3.1), 1);
    const x = mod(k * 137 + 46 * Math.sin(u * 13 + k) + phase(map, 'slowmoss:leaf', time, 44 * wind) - cam.x * 0.2, width + 60) - 30;
    const s = 0.7 + 0.3 * hash(k);
    ctx.save();
    ctx.globalAlpha *= 1 - 0.6 * night;
    put(slowleaf(k % 3), x, lerp(-20, height + 20, u), s, s * (0.5 + 0.5 * Math.abs(Math.cos(u * 13 + k))), Math.sin(u * 13 + k + 1.2) * 0.7);
    ctx.restore();
  }
  // ---- the bank ----
  {
    const y = 282 + rise * F[3];
    if (y - 90 < height) tiled(BW, F[3], (x) => {
      for (const [fx, k, s] of FERNS) if (x + fx > -90 && x + fx < width + 90) lit((n) => fern(k, n), x + fx, y + BANK(fx) + 8, s, s, 0.03 * Math.sin(time * 0.6 + fx) + 0.12 * wind);
      lit(bank, x, y);
    });
  }
  // dust in the sun; after dark, fireflies
  for (const [u, v, k] of MOTES) {
    const x = mod(u * width * 1.4 + 30 * Math.sin(time * 0.2 + k * 2) - cam.x * 0.2, width + 40) - 20;
    const y = 60 + 210 * v + 16 * Math.sin(time * 0.33 + k) + rise * 0.06;
    const b = clamp(Math.sin(time * (0.7 + 0.4 * hash(k)) + k * 3), 0, 1);
    if (night < 0.98) dot(ctx, x, y, 1.2, 1.2, rgba('#fffde0', 0.8 * b * (1 - night)));
    if (night > 0.02) { glow(ctx, x, y, 11, '#dcff9a', 0.7 * b * night); dot(ctx, x, y, 1.3, 1.3, rgba('#fbffd8', b * night)); }
  }
}
// what's painted before it's needed
export const farPieces = () => [farwood(0), midwood(0), bank(0), beam(), ...[0, 1, 2].map((k) => slowleaf(k)), ...[0, 1, 2].map((k) => fern(k, 0)), ...BEARDS.map((b) => farbeard(b[2], 0))];
