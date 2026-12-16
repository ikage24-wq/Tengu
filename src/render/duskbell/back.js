// What's round Twilight Ruins (layout.js BACK): a dusk that won't finish, heaped cloud with the sun in it, hills going to
// lilac, and the rest of the castle going on further than anybody ever walked it, in stumps; every time the bell rings the
// stumps light up whole, one after another, to the edge of the world. The still parts are painted once, soft and out of
// focus; clouds, birds, the remembering and the seeds are live.
import { TAU, piece as anyPiece, poly, ell, cr, lin, rad, rgba, mixHex, lerp, hash, both, glow, mod, crescent, ghostly, worn } from './paint.js';
import { cloudTower, crown, softTree, hazy } from '../farkit.js';
import { phase } from '../phase.js';
import { line, dot } from '../livekit.js';
import { BACK } from './layout.js';

const piece = (key, box, build) => anyPiece(key, box, build, { tight: true });
const F = BACK.map((b) => b.f);
const SUN = 0.64; // where the sun sits, across the screen
const FARC = ['#ffe6d0', '#f8cbc0', '#e4aebc', '#cf9ab4'];
const NEARC = ['#f6cdbc', '#dfa9b0', '#c493ac', '#ab84a8', '#9a7aa2'];
const GREEN = ['#eeeab8', '#c3d2a0', '#94b69c'];
const RED = ['#ffe0b0', '#f8b294', '#d88a90'];

const sky = (w) => piece(`db:b:sky:${w}`, [0, 0, w, 360], (P) => {
  const all = poly([[0, 0], [w, 0], [w, 360], [0, 360]]);
  P.detail(all, lin(0, 0, 0, 360, [[0, '#8093d6'], [0.24, '#a5a6e0'], [0.42, '#d6b4dc'], [0.58, '#f8bfc6'], [0.78, '#ffd8b8'], [1, '#ffecc8']]));
  P.detail(all, rad(w * SUN, 190, w * 0.5, [[0, rgba('#fff6cc', 0.95)], [0.22, rgba('#ffe2b4', 0.55)], [0.55, rgba('#ffc4b4', 0.24)], [1, rgba('#f8b0c0', 0)]]));
});
// the moon the whole castle was built to keep an eye on: nearly full, its shadow on one side
const moon = () => piece('db:b:moon', [-92, -92, 92, 92], (P) => {
  P.detail(ell(0, 0, 90, 90), rad(0, 0, 90, [[0, rgba('#f0f2ff', 0.8)], [0.4, rgba('#c4ceff', 0.34)], [1, rgba('#98a8f4', 0)]]));
  const b = P.detail(ell(0, 0, 33, 33), lin(-33, -20, 33, 20, [[0, '#fffef4'], [0.6, '#f8f0e4'], [1, '#d9d2ea']]));
  for (const [x, y, r] of [[-8, -8, 12], [4, 13, 10]]) P.detail(ell(x, y, r * 1.2, r * 0.8, 0.4), rgba('#d2cbe4', 0.5), { clip: b, blur: 4 });
  P.detail(poly(cr([[10, -36], [24, -18], [28, 4], [20, 24], [6, 36], [44, 36], [44, -36]], true, 5)), rgba('#9a92c8', 0.5), { clip: b, blur: 3 });
});
const disc = () => piece('db:b:sun', [-70, -70, 70, 70], (P) => { P.detail(ell(0, 0, 66, 66), rad(0, 0, 66, [[0, rgba('#fffbe0', 0.9)], [0.5, rgba('#fff2c4', 0.4)], [1, rgba('#ffe8b4', 0)]])); P.detail(ell(0, 0, 33, 33), rad(0, 0, 33, [[0, '#fffff4'], [0.9, '#fffbe4'], [1, rgba('#fffbe4', 0.7)]])); });
// cloud heaped along the sky, the light under it
const CLOUDS = [[130, 54, [-0.3, 1, 0.3], [0.36, 0.66, 0.34]], [170, 40, [0.12, 1, 0.34], [-0.6, 0.5, 0.26]], [104, 46, [0.3, 1, 0.34], [-0.34, 0.6, 0.3]]];
const cloud = (k) => piece(`db:b:cloud:${k}`, [-190, -80, 190, 30], (P) => {
  cloudTower(P, CLOUDS[k], k * 7 + 3, { tones: ['#fff0dc', '#ffd8cc', '#eebcd0', '#c8acd8'], shade: '176,140,204', light: '255,246,226', thin: 0.5, dark: 0.16, lit: 0.5 });
});
const HW = 560;
const hill = (x, q, k) => 20 * Math.sin((x / HW) * TAU + q) + 9 * Math.sin((x / HW) * TAU * 2 + q * 2.3) + (k ? 3 * Math.sin((x / HW) * TAU * 5 + q) : 0);
const hills = (k) => piece(`db:b:hills:${k}`, [-2, -50, HW + 2, 420], (P) => {
  const X = []; for (let x = -24; x <= HW + 24; x += 8) X.push([x, hill(x, k ? 1.4 : 4, k)]);
  // a wood or two along the top of it, standing in behind the rise
  if (k) for (const [x, r] of [[96, 34], [318, 44], [470, 26]]) crown(P, x, hill(x, 1.4, 1) + 1, r, 11, 12, 11, ['#ecc4d0', '#dcb0ca', '#cca0c4'], x, { shade: '#b890bc', gloss: 0.2 });
  const b = P.detail(poly([...X, [HW + 24, 430], [-24, 430]]), lin(0, -34, 0, 120, k ? [[0, '#dcb0cc'], [0.5, '#f2c4c4'], [1, '#ffe0c8']] : [[0, '#d6b6de'], [0.6, '#eec4d2'], [1, '#ffdcc8']]));
  P.stroke(X.map(([x, y]) => [x, y + 2]), rgba('#fff0cc', k ? 0.6 : 0.5), 5, { clip: b, blur: 1.6 });
  // a wood or two down its side, hardly there
});
// ---- the rest of the castle ----
const CW = 680;
// [x, how wide, how high it stands, how high it stood, roof: 0 flat 1 pointed 2 a dome]
const TOWERS = [
  [[90, 62, 96, 178, 1], [326, 54, 150, 224, 1], [540, 108, 70, 120, 2]],
  [[120, 108, 66, 108, 0], [350, 50, 138, 212, 1], [560, 66, 92, 160, 2]],
  [[96, 54, 128, 206, 1], [330, 116, 64, 124, 2], [572, 54, 146, 222, 1]],
];
// a tower's broken top: high one side, down the other in a step or two
const jag = (x0, x1, y, s) => { const d = hash(s) > 0.5 ? 1 : -1; const P = [[0, 0], [0.3, 1], [0.34, 9], [0.6, 12], [0.66, 25], [1, 30]].map(([u, v]) => [lerp(x0, x1, d > 0 ? u : 1 - u), y + v]); return d > 0 ? P : P.reverse(); };
const castle = (q) => piece(`db:b:castle:${q}`, [-10, -200, CW + 10, 440], (P) => hazy(P, [-40, -200, CW + 40, 470], 0.9, (Q) => {
  // the aqueduct that joins it all up, some of its arches down
  for (let i = 0; i < 6; i++) {
    const x = i * (CW / 6) + CW / 12;
    if (hash(q * 5 + i * 2.1) < 0.3) continue;
    const w = CW / 12; const top = -44;
    Q.detail(poly([[x - w - 1, 30], [x - w - 1, top], [x + w + 1, top], [x + w + 1, 30], [x + w - 12, 30], [x + w - 12, -4], ...Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * Math.PI; return [x + Math.cos(a) * (w - 12), -4 - Math.sin(a) * 29]; }), [x - w + 12, 30]]), lin(0, top, 0, 20, [[0, mixHex(FARC[0], FARC[1], 0.5)], [1, FARC[2]]]));
    Q.stroke([[x - w - 1, top + 1], [x + w + 1, top + 1]], FARC[0], 3);
  }
  for (const [i, [x, w, h, , roof]] of TOWERS[q].entries()) {
    const b = Q.detail(poly(worn([[x - w / 2 - 4, 70], [x - w / 2, 10], ...jag(x - w / 2, x + w / 2, -h, q * 9 + i * 3.1), [x + w / 2, 10], [x + w / 2 + 4, 70]], 4)), lin(x - w / 2, 0, x + w / 2, 0, [[0, FARC[2]], [0.5, FARC[1]], [1, FARC[0]]]));
    for (let k = 0; k < 4; k++) { const [u, v] = [x - w / 2 + 6 + (w - 26) * hash(k + i * 3 + q), -h + 34 + (h - 20) * hash(k * 2.3 + i)]; Q.detail(poly(worn([[u, v], [u + 15, v], [u + 15, v + 7], [u, v + 7]], 3)), rgba(k % 2 ? FARC[2] : '#ffffff', 0.36), { clip: b }); }
    if (roof !== 0) Q.detail(poly([[x - w / 2 - 4, -h * 0.62], [x + w / 2 + 4, -h * 0.62], [x + w / 2 + 2, -h * 0.62 + 6], [x - w / 2 - 2, -h * 0.62 + 6]]), FARC[0]);
    // (one window, the sun through it from the other side)
    const wy = -h * 0.34; Q.detail(poly(cr([[x - 6, wy + 14], [x - 6, wy - 2], [x, wy - 10], [x + 6, wy - 2], [x + 6, wy + 14]], true, 4)), '#fff4d0');
    // what's growing out of the top of it
    const d = hash(q * 9 + i * 3.1) > 0.5 ? 1 : -1;
    foliage(Q, x + d * w * 0.3, -h + 26, w * 0.26 + 5, 9, (i + q) % 3 === 1 ? ['#ffe4c4', '#f6bfa8', '#dc9ca8'] : ['#f0e6c4', '#cfcdb0', '#a9b0ae'], i + q * 3, 7);
  }
  const X = []; for (let x = -40; x <= CW + 40; x += 10) X.push([x, 10 * Math.sin((x / CW) * TAU + 1) - 2]);
  Q.detail(poly([...X, [CW + 40, 480], [-40, 480]]), lin(0, -14, 0, 150, [[0, '#e8c0b4'], [0.4, '#e2b2b6'], [1, '#cfa0b4']]));
  Q.stroke(X.map(([x, y]) => [x, y + 2]), rgba('#fff0d0', 0.6), 4, { blur: 1.4 });
  // low trees at the foot of it, a few together
  for (const [x, r] of [[216, 17], [244, 24], [270, 15], [446, 20], [470, 14]]) softTree(Q, x + 24 * (hash(q + x) - 0.5), 12, r, (x + q) % 2 ? ['#f4ecc8', '#d6d2b0', '#b4b8b0'] : ['#ffe6c8', '#f4c4ac', '#d8a0a8'], '#c098a0', x + q);
}));
// one of those towers as it was
const whole = (q, i) => piece(`db:b:mem:${q}:${i}`, [-80, -260, 80, 10], (P) => {
  const [, w, h, H, roof] = TOWERS[q][i];
  const b = roof === 1 ? H - w * 0.9 : roof === 2 ? H - w * 0.46 : H;
  ghostly(P, [[[-w / 2, 0], [-w / 2, -b], [w / 2, -b], [w / 2, 0]]], { fill: 0.3, w: 1.5 });
  if (roof === 1) ghostly(P, [[[-w / 2 - 5, -b], [0, -H], [w / 2 + 5, -b]]], { fill: 0.4, w: 1.5 }); else if (roof === 2) ghostly(P, [Array.from({ length: 13 }, (_, k) => { const a = Math.PI * (1 - k / 12); return [Math.cos(a) * w * 0.48, -b - Math.sin(a) * w * 0.46]; })], { fill: 0.4, w: 1.5 }); else ghostly(P, Array.from({ length: Math.round(w / 22) }, (_, k) => { const x = -w / 2 + k * 22 + 5; return [[x, -b], [x, -b - 9], [x + 11, -b - 9], [x + 11, -b]]; }), { fill: 0.3, w: 1.2 });
  P.detail(poly(crescent(0, -b + 22, 7)), '#ffffff');
  void h;
});
// ---- the outer walls, overgrown ----
const WW = 620;
// each stretch: its broken top, where its arches are, and the heaps of green that have it [x, y, rx, ry, red?]
const WALLS = [
  { top: [[96, -30], [100, -66], [196, -66], [202, -44], [232, -40], [300, 6], [388, 12], [410, -20], [470, -24], [474, -50], [548, -50], [552, -30]], arches: [150, 506], heaps: [[262, -14, 46, 20], [408, -6, 34, 16, 1]], tree: [352, 40] },
  { top: [[80, -30], [150, -24], [158, -54], [262, -54], [266, -84], [330, -84], [336, -54], [372, -50], [430, -8], [520, -6], [546, -30]], arches: [212, 470], heaps: [[402, -24, 44, 20, 1], [110, -26, 40, 15]], tree: [488, 34] },
  { top: [[70, -30], [76, -52], [150, -52], [156, -28], [230, 4], [290, 6], [318, -34], [414, -34], [420, -70], [500, -70], [506, -30]], arches: [110, 366], heaps: [[196, -14, 46, 20], [530, -30, 36, 15, 1]], tree: [262, 42] },
];
// ivy lying over the top of a wall, seen from a long way off: flat, all leaves, light above and shade under
const foliage = (P, x, y, rx, ry, C, seed, r) => {
  P.detail(ell(x, y + 2, rx * 0.94, ry * 0.72), lin(0, y - ry, 0, y + ry, [[0, C[1]], [1, C[2]]]));
  const on = []; const n = Math.round((rx * ry) / (r * r) * 2.6) + 8;
  for (let i = 0; i < n; i++) { const a = i * 2.399 + seed; const u = Math.sqrt((i + 0.5) / n); on.push([x + Math.cos(a) * rx * u, y + Math.sin(a) * ry * u * (Math.sin(a) > 0 ? 1.15 : 0.8), hash(i * 1.7 + seed)]); }
  for (const [lx, ly, h] of on.sort((a, b) => b[1] - a[1])) {
    const t = Math.min(1, Math.max(0, (ly - y + ry) / (ry * 2) + 0.4 * (h - 0.5) + 0.12 * ((lx - x) / rx)));
    const w = r * (0.8 + 0.4 * h); const d = h > 0.5 ? 1 : -1;
    P.detail(poly(cr([[lx - w * 0.7, ly - w * 0.5], [lx + w * 0.7, ly - w * 0.56], [lx + d * w * 0.84, ly + w * 0.2], [lx + d * w * 0.24, ly + w * 0.95], [lx - d * w * 0.6, ly + w * 0.4]], true, 4)), t < 0.45 ? mixHex(C[0], C[1], t / 0.45) : mixHex(C[1], C[2], (t - 0.45) / 0.55));
  }
};
const outer = (q) => piece(`db:b:outer:${q}`, [-1, -170, WW + 1, 620], (P) => hazy(P, [-40, -170, WW + 40, 660], 0.8, (Q) => {
  const W = WALLS[q];
  // a tree that's come up behind it, where it fell
  softTree(Q, W.tree[0], 30, W.tree[1], ['#f2ecc0', '#ccd2a8', '#9ebaa4'], '#b48c98', q + 2);
  const line = worn([[-40, -30], ...W.top, [WW + 40, -30]], 5);
  const b = Q.detail(poly([...line, [WW + 40, 670], [-40, 670]]), lin(0, -80, 0, 420, [[0, NEARC[0]], [0.18, NEARC[1]], [0.5, NEARC[2]], [1, NEARC[3]]]));
  Q.stroke(line.map(([x, y]) => [x, y + 2]), rgba('#fff0d4', 0.85), 5, { clip: b });
  Q.stroke(line.map(([x, y]) => [x, y + 12]), rgba(NEARC[0], 0.6), 12, { clip: b, blur: 5 });
  // its courses, here and there
  for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) { const m = Math.sin(i * 0.9 + j * 0.34 + q * 2) + Math.sin(j * 0.8 - i * 0.4); if (m < 0.9 || hash(i * 2.3 + j * 5.1 + q) < 0.4) continue; const x = 30 + i * 56 + (j % 2) * 26; const y = -40 + j * 27; Q.detail(poly(worn([[x, y], [x + 46, y], [x + 46, y + 22], [x, y + 22]], 6)), rgba('#ffe6d8', 0.12 + 0.12 * hash(i + j)), { clip: b }); }
  // arches with the last light coming through
  for (const x of W.arches) {
    const a = (w, y0, y1) => poly([[x - w, y1], ...Array.from({ length: 15 }, (_, k) => { const t = Math.PI * (1 - k / 14); return [x + Math.cos(t) * w, y0 + w - Math.sin(t) * w]; }), [x + w, y1]]);
    Q.detail(a(44, 14, 210), NEARC[0]); Q.detail(a(43, 17, 210), mixHex(NEARC[0], NEARC[1], 0.6));
    const o = Q.detail(a(33, 26, 212), lin(0, 26, 0, 212, [[0, '#ffdcc4'], [0.55, '#fbc6c0'], [1, NEARC[1]]]));
    Q.detail(ell(x + 10, 92, 34, 40), rgba('#fff4d4', 0.7), { clip: o, blur: 12 });
    Q.detail(poly([[x - 60, 170], [x + 60, 170], [x + 60, 240], [x - 60, 240]]), lin(0, 170, 0, 214, [[0, rgba(NEARC[2], 0)], [1, NEARC[2]]]), { clip: b });
  }
  // the green that's got it: heaps along the top, and what they let down
  for (const [k, [x, y, rx, ry, red]] of W.heaps.entries()) {
    const C = red ? RED : GREEN;
    for (let j = 0; j < 7; j++) {
      const hx = x + (j - 3) * rx * 0.28; const l = 30 + 74 * hash(j * 2.3 + k + q) * (1 - 0.14 * Math.abs(j - 3));
      const c = cr([[hx, y], [hx - 4, y + l * 0.5], [hx + 2, y + l]], false, Math.round(l / 7));
      for (let e = c.length - 1; e > 0; e -= 2) { const u = e / c.length; const r = 10 - 5.4 * u; const [px, py] = c[e]; const d = (e >> 1) % 2 ? 1 : -1; Q.detail(poly(cr([[px - r * 0.5, py - r * 0.6], [px + r * 0.6, py - r * 0.6], [px + d * r * 0.8, py + r * 0.2], [px + d * r * 0.3, py + r], [px - d * r * 0.5, py + r * 0.4]], true, 4)), mixHex(C[1], C[2], 0.2 + 0.7 * hash(e + j))); }
    }
    foliage(Q, x, y - 4, rx, ry, C, k * 3 + q, 10);
  }
}));
export const farPieces = () => [disc(), moon(), ...[0, 1, 2].map((k) => cloud(k)), hills(0), hills(1), ...[0, 1, 2].flatMap((q) => [castle(q), outer(q), ...TOWERS[q].map((_, i) => whole(q, i))])];

// (the moon, on screen; the night is lifted round it too, index.js)
export const MOON = 0.27;
export const moonAt = (rise) => 62 + rise * 0.05;
export const moonClear = (rise) => Math.max(0, Math.min(1, (rise - 340) / 200));

// `recall(d)` how much of the castle is being remembered just now, `d` px from the bell (index.js)
export function drawFar(ctx, cam, width, height, time, map, L, recall) {
  const night = map.night ?? 0;
  const rise = L.H - height - cam.y; // how far the camera has climbed
  const put = (pc, x, y, s = 1, sy = s) => { ctx.save(); ctx.translate(x, y); if (s !== 1 || sy !== 1) ctx.scale(s, sy); both(ctx, pc); ctx.restore(); };
  // (a stretch of something that goes on for ever, kept to its own width so nothing's drawn twice where two meet)
  const tile = (pc, x, y, w) => { ctx.save(); ctx.beginPath(); ctx.rect(x - 0.2, 0, w + 0.4, height); ctx.clip(); put(pc, x, y); ctx.restore(); };
  // the night laid over each distance in turn, all but the moon (as far as it's clear of the castle)
  const clear = moonClear(rise);
  const dark = (a) => {
    if (night < 0.01) return;
    const [mx, my] = [width * MOON, moonAt(rise)];
    ctx.fillStyle = `rgba(38,38,104,${a * night})`; ctx.beginPath(); ctx.rect(0, 0, width, height); ctx.arc(mx, my, 32.4, 0, TAU); ctx.fill('evenodd');
    if (clear < 1) { ctx.fillStyle = `rgba(38,38,104,${a * night * (1 - clear)})`; ctx.beginPath(); ctx.arc(mx, my, 32.4, 0, TAU); ctx.fill(); }
  };
  put(sky(Math.ceil(width)), 0, 0, 1, height / 360);
  dark(0.7);
  // (and a last bit of lilac along the bottom of the night)
  if (night > 0.01) { const g = ctx.createLinearGradient(0, height * 0.12, 0, height * 0.72); g.addColorStop(0, rgba('#9a86dc', 0)); g.addColorStop(1, rgba('#c898dc', 0.42 * night)); ctx.fillStyle = g; ctx.fillRect(0, 0, width, height); }
  if (night > 0.02) for (let k = 0; k < 36; k++) dot(ctx, mod(k * 83.7 - cam.x * 0.015, width), 4 + 230 * hash(k * 2.9), 0.8 + hash(k * 5), 0.8 + hash(k * 5), rgba('#fff4e0', night * (0.3 + 0.6 * Math.abs(Math.sin(time * (0.4 + 0.5 * hash(k)) + k)))));
  const sunY = 128 + rise * 0.06;
  if (night > 0.02) { ctx.save(); ctx.globalAlpha *= night; put(moon(), width * MOON, moonAt(rise)); ctx.restore(); }
  ctx.save(); ctx.globalAlpha *= 1 - night; put(disc(), width * SUN, sunY, 1.1 + 0.03 * Math.sin(time * 0.4)); ctx.restore();
  for (let k = 0; k < 5; k++) {
    const x = mod(k * 262 + phase(map, `db:cloud${k}`, time, 3 + 3 * hash(k) + (map.live?.wind ? 10 : 0)) - cam.x * 0.03, width + 400) - 200;
    ctx.save(); ctx.globalAlpha *= (0.9 - 0.55 * night); put(cloud(k % 3), x, [64, 134, 96, 152, 112][k] + rise * 0.04, [0.8, 0.9, 1.05, 0.7, 0.9][k]); ctx.restore();
  }
  // ---- hills ----
  for (const k of [0, 1]) { const f = F[1] * (k ? 1 : 0.6); const go = cam.x * f; for (let i = Math.floor(go / HW); i * HW - go < width; i++) tile(hills(k), i * HW - go, (k ? 168 : 138) + rise * f, HW); }
  dark(0.3);
  // birds going home, in no hurry, across the sun
  for (let k = 0; k < 5; k++) { const u = mod(time / 46 + k * 0.026, 1); const x = lerp(-30, width + 30, u) - k * 5; const y = 92 + rise * 0.05 + 9 * Math.abs(k - 2) + 12 * Math.sin(u * 7); const w = 3.6 * Math.sin(time * 6.4 + k * 0.9); line(ctx, [[x - 6, y - w], [x, y], [x + 6, y - w]], rgba('#a884b0', 0.9), 1.5); }
  // ---- the rest of the castle ----
  {
    const go = cam.x * F[2];
    const y = 192 + rise * F[2];
    for (let k = Math.floor((go - 10) / CW); k * CW - go < width + 10; k++) {
      const x0 = k * CW - go;
      const q = mod(k, 3);
      tile(castle(q), x0, y, CW);
    }
    dark(0.34);
    for (let k = Math.floor((go - 70) / CW); k * CW - go < width + 70; k++) {
      const q = mod(k, 3);
      TOWERS[q].forEach(([x], i) => {
        const sx = k * CW - go + x;
        if (sx < -80 || sx > width + 80) return;
        const m = recall(900 + 700 * hash(k * 5 + i * 1.9));
        if (m < 0.01) return;
        ctx.save(); ctx.globalAlpha *= m * (0.62 + 0.1 * Math.sin(time * 3 + i)); put(whole(q, i), sx, y + 4); ctx.restore();
      });
    }
  }
  // ---- the outer walls ----
  {
    const go = cam.x * F[3];
    const y = 84 + rise * F[3];
    for (let k = Math.floor((go - 60) / WW); k * WW - go < width + 60; k++) tile(outer(mod(k, 3)), k * WW - go, y, WW);
    dark(0.26);
    // seeds going up past it, lit from behind
    for (let k = 0; k < 9; k++) { const u = mod(time * (0.03 + 0.03 * hash(k)) + hash(k * 3), 1); const x = mod(k * 71 - go + 20 * Math.sin(time * 0.4 + k), width + 40) - 20; const a = Math.sin(Math.PI * u); glow(ctx, x, height * (1 - u), 7, '#ffe8a8', 0.7 * a); dot(ctx, x, height * (1 - u), 1.3, 1.3, rgba('#fffbe0', a)); }
  }
  // the dusk lies over the low part of it all
  { const g = ctx.createLinearGradient(0, height * 0.4, 0, height); g.addColorStop(0, rgba('#ffdcc0', 0)); g.addColorStop(1, rgba('#ffdcc0', 0.34 * (1 - night))); ctx.fillStyle = g; ctx.fillRect(0, 0, width, height); }
}
