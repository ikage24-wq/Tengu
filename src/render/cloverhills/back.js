// What stands behind Clover Hills: a country sewn together like a quilt, every field its own soft puffed patch and the seams
// between them sewn in pale thread, under heaped white clouds that haven't moved since the wind stopped.
import { TAU, piece, cr, poly, ell, lin, rgba, mixHex, lerp, ribbon, clamp } from '../bossart/kit.js';
import { cloudTower, wood, house, softTree } from '../farkit.js';
import { hash, both, at, glow } from './paint.js';
import { BACK } from './layout.js';

const NONE = { lw: 0.01 };
// ---------- the clouds ----------
const TOWERS = [
  [150, 128, [-0.5, 0.5, 0.3], [0.02, 1, 0.34], [0.56, 0.62, 0.28]],
  [128, 74, [-0.52, 0.8, 0.3], [0.2, 1, 0.34]],
  [96, 50, [-0.3, 1, 0.4], [0.5, 0.6, 0.34]],
];
const cloud = (n) => piece(`ch:cloud:${n}:far`, [-TOWERS[n][0] * 1.3, -TOWERS[n][1] * 1.24, TOWERS[n][0] * 1.3, 16], (P) => {
  cloudTower(P, TOWERS[n], n + 11, { tones: ['#ffffff', '#fffdf8', '#e8f0fa', '#c8def2'], shade: '156,186,226', light: '255,255,255', thin: 0.34, dark: 0.13, lit: 0.46 });
}, NONE);

// ---------- the quilt ----------
// each hill rank's cloth: [its colour in the light, and in the fold]
const CLOTHS = {
  mint: ['#c4ecb4', '#8cd0a4'], butter: ['#fdf0b0', '#f2d088'], clover: ['#a8e08c', '#6cc08c'], apricot: ['#fddcac', '#f0b890'],
  heather: ['#e4d4f6', '#bcacdc'], rose: ['#fcd8dc', '#ecaebc'], sage: ['#d8ecc0', '#acd0a4'],
};
const FARC = ['mint', 'sage', 'butter', 'heather', 'mint', 'clover', 'apricot'];
const NEARC = ['clover', 'butter', 'mint', 'apricot', 'heather', 'clover', 'sage', 'rose'];
// One strip of hills, `w` long: crest(x) its skyline above 0; down to `deep`. Every patch is stuffed like a quilt's: its
// middle catches the light and it sinks into its seams.
function quilt(P, w, deep, { crest, cell, rows, C, seed, air, haze, thread }) {
  const A = (c) => mixHex(c, air[0], air[1]);
  const line = [];
  for (let x = -30; x <= w + 30; x += 12) line.push([x, crest(x)]);
  const s = poly([...line, [w + 30, deep], [-30, deep]]);
  P.detail(s, A(CLOTHS.mint[1]));
  const yOf = (x, r) => {
    const u = r / rows;
    return lerp(crest(x), deep, u ** 1.4) + Math.sin(x * 0.009 + r * 1.9 + seed) * 12 * Math.min(1, u * 3);
  };
  const xOf = (k, r) => k * cell * (1 + 0.12 * r) + (hash(r * 11 + seed) - 0.5) * cell + Math.sin(k * 2.1 + r) * cell * 0.14 - cell * r * 0.12;
  const bow = (k, r) => (hash(r * 5 + k * 3) - 0.5) * cell * 0.26;
  // the seam down between two patches
  const down = (k, r, n = 8) => Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const x = xOf(k, r) + bow(k, r) * Math.sin(Math.PI * u * 0.5);
    return [x, yOf(x, r + u)];
  });
  const across = (a, b, r) => Array.from({ length: 11 }, (_, i) => [lerp(a, b, i / 10), yOf(lerp(a, b, i / 10), r)]);
  const cols = Math.ceil(w / cell) + 4;
  for (let r = 0; r < rows; r++) for (let k = -2; k < cols; k++) {
    const [L, R] = [down(k, r), down(k + 1, r)];
    if (R[0][0] < -30 || L[0][0] > w + 30) continue;
    const pts = [...across(L[0][0], R[0][0], r), ...R.slice(1), ...across(L.at(-1)[0], R.at(-1)[0], r + 1).reverse(), ...L.slice(1).reverse()];
    const p = poly(pts);
    const c = CLOTHS[C[Math.floor(hash(k * 5.3 + r * 2.7 + seed) * C.length)]].map(A);
    const mx = (L[4][0] + R[4][0]) / 2;
    const my = yOf(mx, r + 0.46);
    const h = yOf(mx, r + 1) - yOf(mx, r);
    P.detail(p, lin(0, my - h * 0.5, 0, my + h * 0.6, [[0, c[0]], [1, mixHex(c[0], c[1], 0.8)]]), { clip: s });
    // how it's worked: long soft furrows, or rows of little stooks, or nothing at all
    const kind = hash(k * 9.1 + r * 4.3 + seed);
    if (kind < 0.42) for (let i = 0; i < 4; i++) {
      const u = (i + 0.6) / 4.4;
      const f = kind < 0.2 ? across(L[0][0], R[0][0], r + u) : L.map(([x, y], j) => [lerp(x, R[j][0], u), yOf(lerp(x, R[j][0], u), r + j / 8)]);
      P.detail(poly(ribbon(f, () => (kind < 0.2 ? h * 0.1 : cell * 0.085), { n: 2 })), rgba(c[1], 0.5), { clip: p, blur: 1.6 });
    } else if (kind > 0.8 && r) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
      const x = lerp(L[4][0], R[4][0], (i + 0.7 + j * 0.4) / 5);
      const y = yOf(x, r + 0.36 + j * 0.34);
      const q = cell * 0.035 * (1 + r * 0.16);
      P.detail(ell(x + q * 0.8, y + q * 0.9, q * 1.9, q * 0.5), rgba(c[1], 0.8), { clip: p });
      P.detail(poly(cr([[x - q, y + q], [x - q * 0.5, y - q], [x, y - q * 1.5], [x + q * 0.5, y - q], [x + q, y + q]], true, 5)), lin(0, y - q * 1.5, 0, y + q, [[0, A('#fff0b4')], [1, A('#f0c07c')]]), { clip: p });
    }
    // stuffed: light on its belly, shade sinking into the seams
    P.detail(ell(mx - cell * 0.08, my - h * 0.08, cell * 0.36, h * 0.28), rgba('#fffdf0', 0.36), { clip: p, blur: cell * 0.07 });
    P.stroke([...pts, pts[0]], rgba(mixHex(c[1], '#4c98a0', 0.3), 0.5), cell * 0.07, { clip: p, blur: cell * 0.03 });
  }
  // the thread: short pale stitches lying across the seams' length
  const stitch = (l) => {
    const n = thread * 5;
    let d = 0;
    let from = null;
    for (let i = 1; i < l.length; i++) {
      const [a, b] = [l[i - 1], l[i]];
      const m = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let t = 0; t < m; t += 1) {
        const q = [lerp(a[0], b[0], t / m), lerp(a[1], b[1], t / m)];
        if (d % n < 1) from = q;
        if (d % n > n * 0.56 && from) {
          P.stroke([from, q], rgba('#fffdf0', 0.85), thread, { clip: s });
          from = null;
        }
        d += 1;
      }
    }
  };
  for (let r = 1; r < rows; r++) stitch(Array.from({ length: Math.ceil(w / 24) + 3 }, (_, i) => [i * 24 - 30, yOf(i * 24 - 30, r)]));
  for (let r = 0; r < rows; r++) for (let k = -2; k < cols; k++) if (xOf(k, r) > -30 && xOf(k, r) < w + 30) stitch(down(k, r));
  P.detail(s, lin(0, -110, 0, deep, haze));
  return yOf;
}
const farCrest = (x) => -62 - 30 * Math.sin(x * 0.0062 + 1) - 14 * Math.sin(x * 0.017);
const nearCrest = (x) => -52 - 34 * Math.sin(x * 0.0071 + 3.6) - 10 * Math.sin(x * 0.019 + 1);
// a hedge or a little wood along a crest from x0 to x1
const alongCrest = (P, crest, x0, x1, dy, size, c, seed) => {
  const l = [];
  for (let x = x0; x <= x1; x += 12) l.push([x, crest(x) + dy]);
  if (l.length > 1) wood(P, l, size, c[0], c[1], seed, { light: '#ffffe4', shade: '#5c9c9c', foot: size * 0.7 });
};
const farRow = (w) => piece(`ch:row:far:${w}`, [0, -140, w, 260], (P) => {
  for (let k = 0; k * 190 < w; k++) {
    const x = k * 190 + 120 * hash(k * 3);
    alongCrest(P, farCrest, x, x + 34 + 40 * hash(k), 3, 7, ['#c4e8cc', '#a0d0c4'], k + 3);
  }
  quilt(P, w, 260, { crest: farCrest, cell: 124, rows: 4, C: FARC, seed: 3, air: ['#d8f0f4', 0.46], thread: 1.3, haze: [[0, rgba('#d4ecf8', 0.4)], [0.5, rgba('#f0f8ec', 0.2)], [1, rgba('#fffbe4', 0.6)]] });
}, NONE);
const nearRow = (w) => piece(`ch:row:mid:${w}`, [0, -150, w, 400], (P) => {
  const T = ['#d8f4b0', '#a4dc9c', '#78c09c'];
  for (let k = 0; k * 260 < w; k++) {
    const x = k * 260 + 150 * hash(k * 5 + 1);
    alongCrest(P, nearCrest, x, x + 50 + 50 * hash(k), 4, 10, ['#b8e8a8', '#80c8a0'], k + 13);
    softTree(P, x + 24, nearCrest(x + 24) + 5, 15, T, '#b49c94', k);
    softTree(P, x + 62, nearCrest(x + 62) + 5, 12, T, '#b49c94', k + 4);
  }
  const y = quilt(P, w, 400, { crest: nearCrest, cell: 188, rows: 4, C: NEARC, seed: 8, air: ['#e4f4ec', 0.2], thread: 2, haze: [[0, rgba('#e4f4f4', 0.14)], [0.5, rgba('#fbfbe4', 0.06)], [1, rgba('#fff8d8', 0.4)]] });
  // hedges grown up along some of the seams
  for (let r = 1; r < 3; r++) for (let k = 0; k * 330 < w; k++) {
    const x0 = k * 330 + 200 * hash(k * 7 + r * 3);
    const l = [];
    for (let x = x0; x < x0 + 70 + 60 * hash(k + r); x += 12) l.push([x, y(x, r) + 3]);
    wood(P, l, 8 + r * 2, '#b4e49c', '#74c094', k * 3 + r, { light: '#ffffdc', shade: '#4c9490', foot: 8 });
  }
}, NONE);
// The farm on the near hills: its long house and a barn of its own, trees about them; the chimney on the left of its roof
const CHIMNEY = [-21, -40];
const farm = () => piece('ch:farm:mid', [-70, -62, 72, 14], (P) => {
  const T = ['#d8f4b0', '#9cd898', '#6cb898'];
  softTree(P, -42, 4, 19, T, '#b49c94', 2);
  softTree(P, 50, 3, 22, T, '#b49c94', 5);
  P.detail(poly(cr([[-24.6, -22], [-24.6, -40], [-17.4, -40], [-17.4, -22]], true, 2)), '#e8b4a4');
  house(P, 25, 2, 25, '#e88478', 0);
  house(P, -8, 4, 38, '#f0a488', 1);
  wood(P, [[-58, 7], [-40, 4], [-22, 7]], 7, '#bce8a0', '#7cc498', 4, { light: '#ffffdc', shade: '#4c9490', foot: 5 });
  wood(P, [[34, 7], [50, 5], [66, 8]], 6, '#bce8a0', '#7cc498', 6, { light: '#ffffdc', shade: '#4c9490', foot: 5 });
}, NONE);
const wagon = () => piece('ch:wagon:mid', [-34, -32, 36, 6], (P) => {
  P.detail(poly(cr([[-23, -8], [-23, -19], [-12, -28], [6, -28], [17, -19], [18, -8]], true, 7)), lin(0, -28, 0, -8, [[0, '#fff4bc'], [1, '#f4c878']]));
  for (const x of [-13, -3, 7]) P.detail(ell(x, -15, 6, 5), rgba('#fffbe0', 0.5), { blur: 1.4 });
  P.detail(poly(cr([[-24, -10], [19, -10], [17, -3], [-22, -3]], true, 3)), '#d8a080');
  P.detail(poly([[17, -7], [34, -5], [34, -3], [17, -5]]), '#c08c7c');
}, NONE);
const wagonWheel = () => piece('ch:wagonwheel:mid', [-6, -6, 6, 6], (P) => {
  P.detail(ell(0, 0, 5, 5), '#b08078');
  P.detail(ell(0, 0, 3.4, 3.4), '#f0cca0');
  for (let k = 0; k < 3; k++) P.stroke([[Math.cos(k * 1.05) * 4, Math.sin(k * 1.05) * 4], [-Math.cos(k * 1.05) * 4, -Math.sin(k * 1.05) * 4]], '#b08078', 1.2);
}, NONE);

// ---------- the wheat behind the path ----------
const WHEAT = ['#fff6c0', '#fbe08c', '#f2c468', '#dca45c', '#bc8858'];
const standing = (x) => Math.sin(x * 0.0058 + 0.6) > -0.1;
const wheatTop = (x) => -8 - 9 * Math.sin(x * 0.008) - 4 * Math.sin(x * 0.02);
const full = (x) => clamp((Math.sin(x * 0.0058 + 0.6) + 0.1) * 5, 0, 1);
// one fat ear at (x, y), leaning
const fatEar = (P, x, y, l, lean, c0, c1) => {
  const q = (u, v) => [x + lean * u + v, y - u * l];
  P.detail(poly(cr([q(0, -1), q(0.3, -l * 0.23), q(0.7, -l * 0.19), q(1, 0), q(0.7, l * 0.19), q(0.3, l * 0.23), q(0, 1)], true, 5)), lin(x - 3, y - l, x + 3, y, [[0, c0], [1, c1]]));
};
const wheatRow = (w) => piece(`ch:row:near:${w}`, [0, -96, w, 420], (P) => {
  const line = [];
  for (let x = -10; x <= w + 10; x += 16) line.push([x, wheatTop(x)]);
  const s = poly([...line, [w + 10, 420], [-10, 420]]);
  P.detail(s, lin(0, -20, 0, 420, [[0, '#fdeeb8'], [0.14, '#f8e0a0'], [0.4, '#dce4a0'], [1, '#a8d898']]));
  // where it's cut: broad soft swathes, lying the way the scythe went
  for (let r = 0; r < 7; r++) {
    const y = 12 + r * r * 5.6;
    const l = line.map(([x, yy]) => [x, yy + y + 6 * Math.sin(x * 0.009 + r)]);
    P.detail(poly(ribbon(l, () => 7 + r * 2.6, { n: 1 })), rgba(r % 2 ? '#fffbe0' : '#e8c880', 0.4), { clip: s, blur: 3 });
  }
  // the half of it still standing: one soft thick mass with the light coming through it, its ears along the top
  const runs = [];
  let on = null;
  for (let x = -30; x <= w + 30; x += 6) {
    if (standing(x)) (on ??= []).push(x);
    else if (on) runs.push(on), (on = null);
  }
  if (on) runs.push(on);
  for (const run of runs) {
    const h = (x) => 22 + 24 * full(x) + 4 * Math.sin(x * 0.05);
    const m = poly([...run.map((x) => [x, wheatTop(x) - h(x)]), ...run.map((x) => [x, wheatTop(x) + 54 * full(x) ** 0.5 + 5 * Math.sin(x * 0.06)]).reverse()]);
    P.detail(m, lin(0, -60, 0, 60, [[0, '#f8d884'], [0.45, '#eec06c'], [1, rgba('#f0d08c', 0)]]), { blur: 2 });
    for (let x = run[0]; x < run.at(-1); x += 13) {
      const j = x + 8 * hash(x);
      P.detail(poly(ribbon([[j, wheatTop(j) + 46], [j + 3 * (hash(x + 1) - 0.5), wheatTop(j) - 4], [j + 7 * (hash(x + 2) - 0.5), wheatTop(j) - h(j)]], () => 4 + 3 * hash(x + 3), { n: 4 })), rgba(hash(x + 4) > 0.5 ? '#fffbe0' : '#d8b070', 0.3), { clip: m, blur: 1.6 });
    }
    for (let r = 0; r < 3; r++) for (let x = run[0]; x < run.at(-1); x += 10) {
      const k = x * 1.3 + r * 17;
      const j = x + 8 * hash(k) + r * 3;
      const f = full(j);
      if (f < 0.1) continue;
      fatEar(P, j, wheatTop(j) - h(j) + 6 + r * 12 + 6 * hash(k + 1), (13 + 3 * hash(k + 2)) * (0.6 + 0.4 * f), (hash(k + 3) - 0.5) * 7, mixHex(WHEAT[0], WHEAT[1], 0.2 * r), mixHex(WHEAT[2], WHEAT[3], 0.2 + 0.2 * r));
    }
  }
  // stooks where it's cut, in twos and threes: sheaves leaning on one another
  for (let k = 0; k * 300 < w; k++) for (let j = 0; j < 3; j++) {
    const x = k * 300 + 90 * hash(k * 2.2) + j * 47;
    if (standing(x) || standing(x + 34) || standing(x - 34) || (j === 2 && k % 2)) continue;
    const y = wheatTop(x) + 18 + 12 * hash(k * 3 + j);
    P.detail(ell(x + 8, y + 1, 25, 4.4), rgba('#c89c74', 0.36), { blur: 1.6 });
    for (const q of [-1, 1, 0]) {
      const c = cr([[x + q * 13 - 8, y], [x + q * 4 - 4, y - 22], [x + q * 9 - 9, y - 37], [x + q * 9, y - 41], [x + q * 9 + 9, y - 37], [x + q * 4 + 4, y - 22], [x + q * 13 + 8, y]], true, 6);
      P.detail(poly(c), lin(x + q * 8 - 8, y - 40, x + q * 8 + 8, y, [[0, '#fff8cc'], [0.5, q ? '#f6d890' : '#fce4a4'], [1, '#e4b474']]));
    }
    P.detail(poly(ribbon(cr([[x - 8, y - 21], [x, y - 19.6], [x + 8, y - 21]], false, 4), () => 3.4, { n: 2 })), '#f09494');
  }
  // poppies nobody sowed, in a few loose drifts
  for (let k = 0; k * 210 < w; k++) for (let j = 0; j < 5; j++) {
    const x = k * 210 + 130 * hash(k * 3.7) + j * 13 + 8 * hash(j + k);
    const y = wheatTop(x) + 46 + 14 * hash(k * 5 + j) + 5 * Math.sin(j * 2);
    const r = 4 + 1.4 * hash(j * 3 + k);
    const lean = 3 * (hash(j + k * 2) - 0.5);
    P.stroke(cr([[x - lean, y + 15], [x - lean * 0.2, y + 6], [x, y]], false, 4), '#b4cc88', 1.5);
    P.detail(poly(cr([[x - r, y - r * 0.7], [x - r * 0.3, y - r * 1.15], [x + r * 0.4, y - r * 1.1], [x + r, y - r * 0.6], [x + r * 0.66, y + r * 0.5], [x, y + r * 0.8], [x - r * 0.7, y + r * 0.5]], true, 5)), lin(0, y - r, 0, y + r, [[0, '#ffb4a4'], [1, '#f88480']]));
    P.detail(poly(cr([[x - r * 0.62, y - r * 0.2], [x, y - r * 0.7], [x + r * 0.64, y - r * 0.2], [x, y + r * 0.7]], true, 5)), '#ffccb8', { alpha: 0.7 });
  }
  P.detail(s, lin(0, -20, 0, 420, [[0, rgba('#fffbec', 0.1)], [1, rgba('#f4fbe4', 0.06)]]));
}, NONE);

// the front of it, so heavy in the ear it nods by itself with no wind to push it
const nodding = (n) => piece(`ch:nod:near:${n}`, [-34, -84, 34, 10], (P) => {
  for (let k = 0; k < 6; k++) {
    const x = -22 + k * 9 + 4 * hash(k + n);
    const h = 40 + 18 * hash(k * 1.7 + n * 3);
    const lean = (hash(k + n * 5) - 0.5) * 12;
    P.stroke(cr([[x * 0.8, 8], [x + lean * 0.4, -h * 0.5], [x + lean, -h]], false, 5), '#f0d490', 2);
    fatEar(P, x + lean, -h + 2, 16, lean * 0.3, WHEAT[0], mixHex(WHEAT[2], WHEAT[3], 0.3 * hash(k + n)));
  }
}, { ...NONE, fade: [-20, 6, 1] });

export function drawCloverBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.look?.painted !== 'cloverhills') return;
  const night = map.night ?? 0;
  const day = 1 - night;
  const wind = map.chWind ? 1 : 0;
  // (the field's own height on the screen when you stand in it; climbing, the far view sinks, the nearer the faster)
  const field = map.platforms.find((p) => p.art === 'roof')?.y ?? map.groundY;
  const rise = field - height * 0.62 - cam.y;
  const base = height * 0.43;
  const y = (f) => base + rise * f;
  // the sky, deep overhead and pale down by the hills
  const g = ctx.createLinearGradient(0, 0, 0, y(BACK[1].f) + 30);
  g.addColorStop(0, '#5cb4f0');
  g.addColorStop(0.45, '#94d4f6');
  g.addColorStop(0.8, '#d0eef8');
  g.addColorStop(1, '#fffae4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  const sx = width * 0.8 - cam.x * 0.012;
  const sy = 46 + rise * 0.03;
  glow(ctx, sx, sy, 190 + 6 * Math.sin(time * 0.7), '#fff4c0', 0.8 * day);
  glow(ctx, sx, sy, 60 + 3 * Math.sin(time * 1.3), '#ffffff', 0.9 * day);
  if (day > 0.05) {
    ctx.globalAlpha = day;
    ctx.fillStyle = '#fffdf0';
    ctx.beginPath();
    ctx.arc(sx, sy, 17, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // the heaped clouds, each standing where it was the day the wind stopped
  ctx.save();
  ctx.globalAlpha = 0.55 + 0.45 * day;
  for (const [n, x, up] of [[1, 40, 26], [0, 400, 0], [2, 800, 44]]) {
    const span = width + 460;
    const px = ((((x - cam.x * BACK[0].f + time * 9 * wind) % span) + span) % span) - 220;
    at(ctx, cloud(n), px, y(0.06) - up - 34);
  }
  ctx.restore();
  const strip = (row, f) => {
    const w = Math.ceil((map.width * f + width + 40) / 10) * 10;
    ctx.save();
    ctx.translate(-cam.x * f - 10, y(f));
    both(ctx, row(w));
    return () => ctx.restore();
  };
  strip(farRow, BACK[1].f)();
  // cloud shade lying on the far hills, not going anywhere
  for (const [x, w] of [[140, 130], [470, 170], [880, 140]]) glow(ctx, x - cam.x * BACK[1].f + time * 9 * wind % 700, y(BACK[1].f) + 22, w, '#5ca0b8', 0.2 * day, 26);
  const done = strip(nearRow, BACK[2].f);
  // the farmhouse, and the smoke of its kitchen, straight up like a string; the hay wagon on the lane
  for (const hx of [250, 930]) {
    const hy = nearCrest(hx) + 12;
    for (let k = 0; k < 13; k++) {
      const u = ((time * 0.075 + k / 13) % 1);
      const px = hx + CHIMNEY[0] + (wind ? u * u * 90 : Math.sin(u * 5 + time * 0.3) * 1.6 * u);
      glow(ctx, px, hy + CHIMNEY[1] - u * 118, 5 + 8 * u, '#ffffff', 0.75 * (1 - u) * Math.min(1, u * 9));
    }
    at(ctx, farm(), hx, hy);
  }
  const lane = map.width * BACK[2].f + width;
  const wx = (time * 5) % (lane + 120) - 60;
  const wy = nearCrest(wx) + 62;
  const tilt = Math.atan2(nearCrest(wx + 12) - nearCrest(wx - 12), 24);
  ctx.save();
  ctx.translate(wx, wy + Math.abs(Math.sin(time * 2.2)) * 0.6);
  ctx.rotate(tilt);
  at(ctx, wagon(), 0, 0);
  for (const x of [-14, 10]) at(ctx, wagonWheel(), x, 1, (time * 5) / 5);
  ctx.restore();
  done();
  const back = strip(wheatRow, BACK[3].f);
  // light running over the standing ears
  if (day > 0.05) for (let k = 0; k < 26; k++) {
    const x = k * 78 + 40 * hash(k);
    if (!standing(x)) continue;
    const a = Math.max(0, Math.sin(time * 0.9 - x * 0.012)) ** 6;
    glow(ctx, x, -42, 52, '#fffdea', 0.5 * a * day, 20);
  }
  const off = cam.x * BACK[3].f;
  for (let k = Math.floor((off - 40) / 36); k * 36 < off + width + 40; k++) {
    const x = k * 36 + 16 * hash(k * 3.1);
    if (standing(x - 16) && standing(x + 16)) at(ctx, nodding(((k % 5) + 5) % 5), x, 6 - 9 * Math.sin(x * 0.008) - 4 * Math.sin(x * 0.02), Math.sin(time * 1.05 - x * 0.013) * (0.05 + 0.1 * wind) + 0.06 * wind);
  }
  back();
  if (night > 0.02) {
    // (the night's blue laid through the colours, so the patches and the wheat keep theirs under the moon)
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = mixHex('#ffffff', '#4c5cae', night);
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
    // the farm's windows, where the wheat isn't in front of them
    for (const hx of [250, 930]) for (const [x, r] of [[0.4, 15], [30.5, 12]]) {
      const [px, py] = [hx + x - cam.x * BACK[2].f - 10, y(BACK[2].f) + nearCrest(hx) + 5];
      const wx2 = px + cam.x * BACK[3].f + 10;
      if (py < y(BACK[3].f) + wheatTop(wx2) - (standing(wx2) ? 44 : 4)) for (const [q, c, k] of [[r, '#ffc860', 0.8], [r * 0.4, '#fff0b0', 1]]) glow(ctx, px, py, q, c, night * k);
    }
    // the moon, and stars a farmer would know
    for (let k = 0; k < 46; k++) {
      const px = (((hash(k) * 1300 - cam.x * 0.01) % width) + width) % width;
      const py = hash(k + 70) * Math.max(40, y(BACK[1].f) - 70);
      const a = night * (0.45 + 0.4 * Math.sin(time * (0.8 + hash(k)) + k * 2));
      glow(ctx, px, py, 2 + 2.6 * hash(k + 5) ** 3, '#ffffff', a);
    }
    glow(ctx, sx, sy, 90, '#dce4ff', 0.6 * night);
    ctx.globalAlpha = night;
    ctx.fillStyle = '#fffcee';
    ctx.beginPath();
    ctx.arc(sx, sy, 15, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  map.skyLights = night > 0.02 ? [{ x: sx, y: sy, r: 60, hole: 1.15, glow: false }] : null;
}
