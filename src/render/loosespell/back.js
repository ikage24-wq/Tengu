// The wood round Moonleaf Grove (layout.js BACK), far to near: a blue dusk with light coming down through it, pale trunk
// behind pale trunk, a few great silver trees with a mage's home built round one, and the soft bank behind the lane. All of
// it is paler and softer than the lane, and none of it has an outline. The still parts are painted once, each layer one long
// painting that joins its own start; mist, light and the windows are drawn each frame.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, hash, rect, both, glow, GOLD } from './paint.js';
import { crown as heap } from '../farkit.js';
import { phase } from '../phase.js';
import { dot } from '../livekit.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
const FAR = { lw: 0.01 };
const mod = (v, n) => ((v % n) + n) % n;
const ease = (u) => { const q = Math.min(1, Math.max(0, u)); return q * q * (3 - 2 * q); };
// a line that comes round to where it began: `waves` [height, how many in `w`, where it starts]
const roll = (w, waves) => (x) => waves.reduce((s, [a, k, p]) => s + a * Math.sin((x / w) * TAU * k + p), 0);
const runOf = (w, f, step = 12) => Array.from({ length: Math.round((w + 48) / step) + 1 }, (_, i) => [-24 + i * step, f(-24 + i * step)]);

const SKY = ['#7c8cd8', '#93b0e6', '#b6daec', '#e4f7e8'];
const PALE = ['#d8eef2', '#c0dcec', '#aacce4'];
const BARK = ['#dcecf8', '#b6cfea', '#94b0da'];
const LEAF = ['#dcf6ea', '#a6dcd8', '#7cb6d0'];
const BANK = ['#a8e0d0', '#74bcc4', '#5c9abc', '#5680b0'];

const sky = (w) => piece(`lo:b:sky:${w}:far`, [0, 0, w, 360], (P) => {
  P.detail(rect(0, 0, w, 360), lin(0, 0, 0, 360, [[0, SKY[0]], [0.36, SKY[1]], [0.7, SKY[2]], [1, SKY[3]]]));
  P.detail(rect(0, 0, w, 360), rad(w * 0.6, 280, w * 0.6, [[0, rgba('#fffbe8', 0.75)], [0.5, rgba('#fffbe8', 0.34)], [1, rgba('#fffbe8', 0)]]));
}, FAR);
// a slab of light leaning down through the leaves
const shaft = () => piece('lo:b:shaft:far', [-140, -20, 140, 420], (P) => { P.detail(poly([[-26, -10], [26, -10], [110, 410], [-70, 410]]), lin(0, 0, 0, 400, [[0, rgba('#fffbe6', 0.6)], [0.6, rgba('#f0f8ff', 0.28)], [1, rgba('#f0f8ff', 0)]]), { blur: 13 }); }, FAR);
const mist = (k) => piece(`lo:b:mist:${k}:far`, [-230, -60, 230, 60], (P) => { for (let i = 0; i < 6; i++) { const x = -130 + i * 52; P.detail(ell(x, 14 * (hash(k * 5 + i) - 0.5), 76, 13 + 8 * hash(k + i * 2)), rgba('#eefaf6', 0.26), { blur: 14 }); } }, FAR);

// ---------- a tree ----------
// Going up out of sight from (x, foot), its foot spreading; light down its west side, shade down its east.
function bole(P, x, w, C, { top, foot, lean = 0, seed = 1, ridges = 2, blur = 0 }) {
  const l = cr([[x - w * 1.3, foot + 26], [x - w * 0.78, foot - 20], [x - w * 0.56, foot - 90], [x - w * 0.46 + lean * 0.3, foot - 210], [x - w * 0.4 + lean, top]], false, 8);
  const r = cr([[x + w * 0.4 + lean, top], [x + w * 0.46 + lean * 0.3, foot - 210], [x + w * 0.58, foot - 84], [x + w * 0.84, foot - 16], [x + w * 1.4, foot + 26]], false, 8);
  const b = P.detail(poly([...l, ...r]), lin(x - w * 0.6, 0, x + w * 0.6, 0, [[0, C[1]], [0.22, C[0]], [0.6, C[1]], [1, C[2]]]), blur ? { blur } : {});
  P.stroke(r, rgba(C[2], 0.55), w * 0.4, { clip: b, blur: w * 0.12 });
  P.stroke(l.map(([a, c]) => [a + 3, c]), rgba('#ffffff', 0.55), 5, { clip: b, blur: 2.4 });
  // a few long birch marks, worn soft
  for (let i = 0; i < ridges * 2; i++) {
    const y = lerp(top + 60, foot - 60, (i + 0.5 * hash(seed + i)) / (ridges * 2));
    const u = 0.56 * (hash(seed * 3 + i) - 0.5);
    P.band(b, [[x + (u - 0.17) * w, y], [x + u * w, y + 0.6], [x + (u + 0.17) * w, y - 1]], (q) => w * 0.045 * Math.sin(Math.PI * q), rgba(C[2], 0.5));
  }
  return b;
}
// an arm of one, its light on top
function arm(P, l, w, C, o = {}) {
  const b = P.detail(poly(ribbon(l, (u) => w * (1 - 0.76 * u), { n: 9 })), C[1], o);
  P.stroke(cr(l, false, 9).map(([x, y]) => [x, y - w * 0.2]), rgba(C[0], 0.85), w * 0.3, { clip: b, blur: w * 0.1 });
  P.stroke(cr(l, false, 9).map(([x, y]) => [x, y + w * 0.3]), rgba(C[2], 0.45), w * 0.3, { clip: b, blur: w * 0.12 });
  return b;
}
const down = (P, x0, x1, y0, y1, c, k) => P.detail(rect(x0, y0, x1 - x0, y1 - y0 + 60), lin(0, y0, 0, y1, [[0, rgba(c, 0)], [1, rgba(c, k)]]), { comp: 'source-atop' });

// ---------- the far wood ----------
const FW = 2 * 460;
const FTOP = -190;
const farwood = () => piece('lo:b:farwood:far', [0, FTOP, FW, 420], (P) => {
  for (const o of [-FW, 0, FW]) {
    for (const [x, w, lean] of [[30, 22, -5], [236, 18, 6], [420, 26, 4], [640, 18, -6], [846, 24, 4]]) bole(P, x + o, w, PALE.map((c) => mixHex(c, '#d4ecf0', 0.55)), { top: FTOP - 10, foot: 390, lean, ridges: 1, blur: 1.6 });
    for (const [x, w, lean, s] of [[132, 48, 8, 1], [540, 58, -8, 2], [748, 40, 5, 3]]) {
      arm(P, [[x + o, -40], [x + o + 50, -96], [x + o + 104, -122]], 17, PALE, { blur: 1 });
      bole(P, x + o, w, PALE, { top: FTOP - 10, foot: 380, lean, seed: s, ridges: 2, blur: 1 });
    }
    for (const [x, y, rx, ry] of [[70, -150, 160, 46], [330, -168, 150, 34], [560, -142, 170, 50], [820, -164, 150, 38]]) heap(P, x + o, y, rx, ry, 40, 20, ['#e2f6ee', '#bfe2e6', '#a2cade'], x, { shade: '#86aed4', gloss: 0.3 });
  }
  down(P, -2, FW + 2, 90, 330, '#e2f5ea', 0.85);
}, FAR);

// ---------- the mages who live up high ----------
const MW = 2 * 600;
const MTOP = -230;
// the homes built right round a trunk: [x, floor y, half as wide as it is, its roof's colours]
const HOMES = [[300, 116, 58, ['#d8cff2', '#beb2e6', '#a49ad8']], [930, 62, 52, ['#c8e8ec', '#a2d0e0', '#88b6d6']]];
const WINDOWS = HOMES.map(([x, y, w]) => [x - w * 0.34, y - 22, 8]);
const ROPEWAY = [[300 + 56, 117], [470, 142], [590, 134], [672, 102]];
const LAMPS = [0.26, 0.54, 0.8];
function home(P, x, y, w, C) {
  // what it stands on: a round floor on three struts
  for (const d of [-1, 0, 1]) P.detail(poly(ribbon([[x + d * w * 0.82, y + 6], [x + d * w * 0.5, y + 30], [x + d * w * 0.24, y + 52]], (u) => 8 - 4 * u, { n: 6 })), BARK[2]);
  const wall = P.detail(poly(cr([[x - w * 0.78, y + 2], [x - w * 0.8, y - 26], [x - w * 0.74, y - 46], [x + w * 0.74, y - 46], [x + w * 0.8, y - 26], [x + w * 0.78, y + 2]], true, 4)), lin(x - w, 0, x + w, 0, [[0, '#f8f4f8'], [0.5, '#e8e4f4'], [1, '#c4c6e6']]));
  P.stroke([[x - w, y - 44], [x + w, y - 44]], rgba('#8c80c0', 0.5), 12, { clip: wall, blur: 4 });
  P.detail(ell(x - 0.34 * w, y - 22, 10, 12.6), '#fffaf4'); P.detail(ell(x - 0.34 * w, y - 22, 8, 10.4), '#f4dcd0');
  // (a window and a door, never two windows side by side: under that hat they'd be a face)
  for (const [k, c] of [[2.6, '#fffaf4'], [0, C[2]]]) P.detail(poly([...cr([[x + w * 0.26 - 9 - k, y + 3], [x + w * 0.26 - 9 - k, y - 18], [x + w * 0.26, y - 28 - k], [x + w * 0.26 + 9 + k, y - 18], [x + w * 0.26 + 9 + k, y + 3]], false, 6)]), c, { clip: wall });
  const f = P.detail(poly(cr([[x - w, y], [x, y + 4], [x + w, y], [x + w * 0.94, y + 8], [x, y + 13], [x - w * 0.94, y + 8]], true, 5)), lin(0, y, 0, y + 12, [[0, BARK[0]], [1, BARK[2]]]));
  P.stroke(cr([[x - w, y + 1], [x, y + 5], [x + w, y + 1]], false, 6), rgba('#ffffff', 0.7), 2, { clip: f });
  // one long soft hat of a roof, leaning a little, its leaves in three loose rows
  const roof = P.detail(poly([...cr([[x - w * 1.12, y - 34], [x - w * 0.76, y - 54], [x - w * 0.34, y - 76], [x + w * 0.02, y - 112], [x + w * 0.2, y - 122]], false, 7), ...cr([[x + w * 0.2, y - 122], [x + w * 0.24, y - 102], [x + w * 0.46, y - 74], [x + w * 0.8, y - 54], [x + w * 1.12, y - 34], [x + w * 0.5, y - 29], [x, y - 27], [x - w * 0.5, y - 29], [x - w * 1.12, y - 34]], false, 7)]), lin(x - w, 0, x + w, 0, [[0, C[0]], [0.5, C[1]], [1, C[2]]]));
  for (const [v, k] of [[0.42, 6], [0.68, 8], [0.9, 10]]) for (let i = 0; i < k; i++) { const u = (i + 0.5) / k * 2 - 1; const q = w * 1.1 * v; P.detail(ell(x + u * q + w * 0.14 * (1 - v), y - 118 + 88 * v + 6 * (1 - u * u), (q / k) * 1.2, 8), rgba(C[0], 0.28 * (1 - 0.5 * u)), { clip: roof, blur: 1.4 }); }
  P.stroke(cr([[x - w * 1.06, y - 37], [x - w * 0.72, y - 56], [x - w * 0.31, y - 77], [x + w * 0.05, y - 111]], false, 7), rgba('#ffffff', 0.6), 3.4, { clip: roof, blur: 1 });
}
const high = () => piece('lo:b:high:mid', [0, MTOP, MW, 430], (P) => {
  for (const o of [-MW, 0, MW]) {
    const X = (l) => l.map(([x, y]) => [x + o, y]);
    bole(P, 560 + o, 34, BARK.map((c) => mixHex(c, '#cfe4f0', 0.45)), { top: MTOP - 10, foot: 400, lean: 8, seed: 4, ridges: 2 });
    bole(P, 70 + o, 40, BARK.map((c) => mixHex(c, '#cfe4f0', 0.45)), { top: MTOP - 10, foot: 400, lean: -6, seed: 6, ridges: 2 });
    for (const [x, w, lean, s, arms] of [[300, 84, 8, 1, [[[300, 20], [390, -34], [480, -52]], [[300, -30], [214, -84], [140, -100]]]], [700, 62, -8, 2, [[[700, 70], [770, 26], [820, 14]]]], [930, 76, 6, 3, [[[930, 250], [1e3, 206], [2 * 534, 196]], [[930, -60], [860, -116], [800, -132]]]]]) {
      for (const a of arms) arm(P, X(a), w * 0.3, BARK);
      bole(P, x + o, w, BARK, { top: MTOP - 10, foot: 396, lean, seed: s, ridges: 3 });
    }
    // their leaves: a roof of them overhead, and a heap at the end of each arm
    for (const [x, y, rx, ry, n, r] of [[480, -62, 58, 26, 18, 15], [140, -110, 62, 28, 18, 15], [822, 4, 42, 20, 14, 12], [2 * 536, 186, 44, 20, 14, 12], [300, -206, 210, 44, 54, 26], [700, -216, 170, 34, 44, 24], [2 * 500, -204, 200, 42, 52, 26]]) heap(P, x + o, y, rx, ry, n, r, LEAF, x, { shade: '#6c94c8', gloss: 0.36 });
    // one way across, its lanterns lit
    const c = cr(X(ROPEWAY), false, 8);
    P.stroke(c, BARK[2], 6); P.stroke(c.map(([x, y]) => [x, y - 1.6]), BARK[0], 2.4);
    P.stroke(c.map(([x, y]) => [x, y - 17]), rgba(BARK[2], 0.9), 1.8);
    for (const u of LAMPS) { const e = c[Math.round(u * (c.length - 1))]; P.stroke([[e[0], e[1] - 17], [e[0], e[1] + 1]], BARK[2], 1.8); P.detail(ell(e[0], e[1] + 11, 4, 5), '#ffe2a6'); }
    for (const [x, y, w, C] of HOMES) home(P, x + o, y, w, C);
  }
  down(P, -2, MW + 2, 170, 380, '#cdebe6', 0.8);
}, FAR);
const litwindow = (r) => piece(`lo:b:lit:${r}:mid`, [-r - 2, -r * 1.3 - 2, r + 2, r * 1.3 + 2], (P) => { P.detail(ell(0, 0, r, r * 1.3), rad(0, r * 0.3, r * 1.5, [[0, '#fffbe4'], [0.6, GOLD[1]], [1, GOLD[2]]])); }, FAR);

// ---------- just behind the lane ----------
const BW = 2 * 420;
const BLAND = roll(BW, [[10, 2, 0.6], [5, 3, 2]]);
const near = () => piece('lo:b:bank:near', [0, -110, BW, 420], (P) => {
  for (const o of [-BW, 0, BW]) {
    for (const [x, rx, ry, n, r] of [[96, 74, 32, 26, 17], [452, 92, 40, 32, 19], [690, 56, 25, 20, 15]]) heap(P, x + o, BLAND(x) + 4, rx, ry, n, r, [BANK[0], BANK[1], BANK[2]], x, { shade: '#5078ac', gloss: 0.34 });
    // three tall ferns, each one a few broad fronds
    for (const [x, s] of [[262, 1], [584, 0.84], [800, 0.94]]) for (const [a, l] of [[-0.62, 70], [0.6, 74], [-0.2, 88], [0.22, 84]]) {
      const [x0, y0] = [x + o, BLAND(x) + 16];
      const c = cr([[x0, y0], [x0 + a * l * 0.5 * s, y0 - l * 0.62 * s], [x0 + a * l * 1.3 * s, y0 - l * 0.94 * s]], false, 8);
      const b = P.detail(poly(ribbon(c, (u) => 17 * s * Math.sin(Math.PI * Math.min(1, 0.14 + 0.86 * u)) ** 0.8, { n: 1 })), lin(0, y0 - l * s, 0, y0, [[0, BANK[0]], [0.6, BANK[1]], [1, BANK[2]]]));
      P.stroke(c, rgba('#e6fbee', 0.6), 1.6, { clip: b });
    }
  }
  const l = runOf(BW, (x) => BLAND(x) + 16);
  const g = P.detail(poly([...l, [BW + 24, 430], [-24, 430]]), lin(0, 0, 0, 130, [[0, BANK[1]], [0.4, BANK[2]], [1, BANK[3]]]));
  P.stroke(l.map(([x, y]) => [x, y + 3]), rgba('#d8f8e6', 0.6), 6, { clip: g, blur: 2 });
}, FAR);
export const farPieces = () => [shaft(), mist(0), mist(1), litwindow(8), farwood(), high(), near()];

export function drawFar(ctx, cam, width, height, time, map, L) {
  const night = map.night ?? 0;
  const rise = L.H - height - cam.y; // how far the camera has climbed
  const put = (pc, x, y, s = 1, sy = s) => {
    ctx.save();
    ctx.translate(x, y);
    if (s !== 1 || sy !== 1) ctx.scale(s, sy);
    both(ctx, pc);
    ctx.restore();
  };
  const run = (pc, w, go, y) => { for (let k = Math.floor(go / w); k * w - go < width; k++) put(pc, k * w - go, y); };
  const dark = (c, a) => { if (night < 0.01) return; ctx.fillStyle = `rgba(${c},${a * night})`; ctx.fillRect(0, 0, width, height); };
  put(sky(Math.ceil(width)), 0, 0, 1, height / 360);
  dark('34,42,116', 0.72);
  if (night > 0.02) for (let k = 0; k < 26; k++) dot(ctx, mod(k * 83.7 - cam.x * 0.02, width), 6 + 210 * hash(k * 2.9), 0.8 + hash(k * 5), 0.8 + hash(k * 5), rgba('#f4f6ff', night * (0.3 + 0.5 * Math.abs(Math.sin(time * 0.6 + k * 2.3)))));
  run(farwood(), FW, cam.x * F[1], 16 + rise * F[1]);
  dark('34,44,112', 0.5);
  // light coming down between them, opening and closing
  for (let k = 0; k < 3; k++) {
    const x = mod(k * 291 + 60 - cam.x * 0.09, width + 320) - 160;
    const pace = [0.16, 0.21, 0.26][k];
    ctx.save();
    ctx.globalAlpha *= (0.55 + 0.45 * Math.sin(time * pace + k * 2.1)) * (1 - 0.66 * night);
    put(shaft(), x, -20 + rise * 0.03, 1.2 + 0.3 * hash(k), height / 350);
    ctx.restore();
    for (let i = 0; i < 4; i++) { const u = mod(time * 0.035 + hash(k * 4 + i), 1); dot(ctx, x + 6 + 50 * (1 - u) * hash(i * 3 + k) + 8 * Math.sin(time * 0.6 + i), height * (0.94 - 0.9 * u), 1.3, 1.3, rgba('#fffdf0', 0.8 * Math.sin(Math.PI * u))); }
  }
  for (let k = 0; k < 4; k++) {
    const x = mod(k * 310 + phase(map, `loose:mist${k}`, time, 4 + 3 * hash(k)) - cam.x * 0.1, width + 480) - 240;
    ctx.save();
    ctx.globalAlpha *= (0.75 + 0.25 * Math.sin(time * 0.2 + k * 2)) * (1 - 0.6 * night);
    put(mist(k % 2), x, 120 + 150 * hash(k * 1.9 + 2) + rise * 0.1);
    ctx.restore();
  }
  // ---- the mages up high ----
  {
    const go = cam.x * F[2] + 60;
    const y = 10 + rise * F[2];
    run(high(), MW, go, y);
    dark('36,42,108', 0.5);
    // the windows over the dark: somebody goes to bed, somebody gets up
    for (let k = Math.floor(go / MW); k * MW - go < width; k++) {
      const x = k * MW - go;
      WINDOWS.forEach(([wx, wy, r], i) => {
        const on = ease((Math.sin(time * 0.13 + i * 2.4 + k) + 0.8 + 0.5 * night) * 3);
        if (on < 0.02 || x + wx < -30 || x + wx > width + 30) return;
        ctx.save();
        ctx.globalAlpha *= on;
        glow(ctx, x + wx, y + wy, r * 3, '#ffe0a0', 0.3 + 0.3 * night);
        put(litwindow(r), x + wx, y + wy);
        ctx.restore();
      });
      const c = cr(ROPEWAY, false, 8);
      LAMPS.forEach((u, i) => { const e = c[Math.round(u * (c.length - 1))]; glow(ctx, x + e[0], y + e[1] + 11, 20, '#ffe0a0', (0.3 + 0.35 * night) * (0.86 + 0.14 * Math.sin(time * 1.7 + i * 2))); dot(ctx, x + e[0], y + e[1] + 11, 4, 5, '#ffe2a6'); });
    }
  }
  // ---- just behind the lane ----
  {
    const go = cam.x * F[3];
    const y = 252 + rise * F[3];
    run(near(), BW, go, y);
    dark('34,42,104', 0.46);
    for (let k = 0; k < 9; k++) { const u = mod(time * 0.07 + hash(k * 3), 1); const x = mod(k * 97 - go + 14 * Math.sin(time * 0.5 + k), width + 40) - 20; const r = 1.4 + hash(k * 2); const a = Math.sin(Math.PI * u); glow(ctx, x, y - 4 - 90 * u, 7 * r, k % 3 ? '#c8fcec' : '#ffe8b4', 0.5 * a); dot(ctx, x, y - 4 - 90 * u, r * 0.7, r * 0.7, rgba('#ffffff', 0.9 * a)); }
  }
}
