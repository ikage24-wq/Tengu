// What's round Twilight Ruins (layout.js BACK): a dusk that won't finish, hills going blue, and the rest of the castle going
// on further than anybody ever walked it, in stumps; every time the bell rings the stumps light up whole, one after another,
// to the edge of the world. The still parts are painted once; clouds, birds, the remembering and the seeds are live.
import { TAU, piece, poly, ell, cr, lin, rad, rgba, mixHex, lerp, clamp, hash, both, glow, mod, ease, ghostly } from './paint.js';
import { phase } from '../phase.js';
import { line, dot } from '../livekit.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
const SUN = 0.64; // where the sun sits, across the screen
const FARC = ['#f6bca0', '#e49c98', '#c88498', '#a87296'];
const NEARC = ['#a87484', '#84587a', '#684a70', '#503e64'];
const GREEN = ['#c8b47c', '#94946c', '#647c68', '#48645f', '#385058'];

const sky = (w) => piece(`db:b:sky:${w}`, [0, 0, w, 360], (P) => {
  P.detail(poly([[0, 0], [w, 0], [w, 360], [0, 360]]), lin(0, 0, 0, 360, [[0, '#3f5492'], [0.2, '#6f6fa8'], [0.38, '#b482ae'], [0.56, '#f09c94'], [0.78, '#ffc890'], [1, '#ffe8b4']]));
  P.detail(poly([[0, 0], [w, 0], [w, 360], [0, 360]]), rad(w * SUN, 190, w * 0.44, [[0, rgba('#fff0b4', 0.9)], [0.22, rgba('#ffd09c', 0.5)], [0.55, rgba('#ffa8a0', 0.22)], [1, rgba('#f890a8', 0)]]));
});
// the moon the whole castle was built to keep an eye on: nearly full, its shadow on one side
const moon = () => piece('db:b:moon', [-92, -92, 92, 92], (P) => {
  P.detail(ell(0, 0, 90, 90), rad(0, 0, 90, [[0, rgba('#e8ecff', 0.75)], [0.4, rgba('#b8c4ff', 0.34)], [1, rgba('#8c9cf0', 0)]]));
  const b = P.detail(ell(0, 0, 33, 33), lin(-33, -20, 33, 20, [[0, '#fffdf0'], [0.6, '#f4ecd8'], [1, '#cfc8e0']]));
  for (const [x, y, r] of [[-12, -10, 7], [6, 8, 9], [-8, 14, 4.6], [14, -12, 4], [-20, 4, 3.6], [0, -20, 3]]) P.detail(ell(x, y, r, r * 0.94), rgba('#b8b0d0', 0.45), { clip: b });
  P.detail(poly(cr([[10, -36], [24, -18], [28, 4], [20, 24], [6, 36], [44, 36], [44, -36]], true, 5)), rgba('#8078b4', 0.62), { clip: b, blur: 1.6 });
});
const disc = () => piece('db:b:sun', [-70, -70, 70, 70], (P) => { P.detail(ell(0, 0, 66, 66), rad(0, 0, 66, [[0, rgba('#fffbe0', 0.9)], [0.5, rgba('#fff0b8', 0.4)], [1, rgba('#ffe0a0', 0)]])); P.detail(ell(0, 0, 33, 33), '#fffbe8'); });
// long clouds lying along the light, gold underneath
const cloud = (k) => piece(`db:b:cloud:${k}`, [-150, -26, 150, 22], (P) => {
  const n = 5 + k;
  for (let i = 0; i < n; i++) { const x = lerp(-100, 100, i / (n - 1)); const r = 26 + 22 * hash(k * 7 + i); P.detail(ell(x, 3 * (hash(k + i) - 0.5), r + 14, 6 + 4 * hash(k * 3 + i)), ['#a08cb0', '#b890a8', '#8c88b4'][k % 3]); }
  for (let i = 0; i < n; i++) { const x = lerp(-96, 96, i / (n - 1)); const r = 20 + 20 * hash(k * 7 + i); P.detail(ell(x + 5, 5 + 2 * (hash(k + i) - 0.5), r + 10, 3.4), '#ffc49c'); P.detail(ell(x + 8, 6.6 + 2 * (hash(k + i) - 0.5), r, 1.6), '#fff0c8'); }
});
const HW = 560;
const hill = (x, q, k) => 20 * Math.sin((x / HW) * TAU + q) + 9 * Math.sin((x / HW) * TAU * 2 + q * 2.3) + (k ? 3 * Math.sin((x / HW) * TAU * 7 + q) : 0);
const hills = (k) => piece(`db:b:hills:${k}`, [-2, -50, HW + 2, 420], (P) => {
  const X = []; for (let x = -6; x <= HW + 6; x += 8) X.push([x, hill(x, k ? 1.4 : 4, k)]);
  P.detail(poly([...X, [HW + 6, 430], [-6, 430]]), lin(0, -30, 0, 110, k ? [[0, '#c894a0'], [1, '#e4a89c']] : [[0, '#e0a8a4'], [1, '#f6c4a4']]));
  P.stroke(X.map(([x, y]) => [x, y + 1.4]), rgba('#ffe4b8', k ? 0.55 : 0.4), 2.2);
  if (k) for (let i = 0; i < 26; i++) { const x = HW * hash(i * 3.3); const y = hill(x, 1.4, 1); P.detail(ell(x, y, 7 + 5 * hash(i), 5 + 3 * hash(i * 2)), '#b8869a'); P.detail(ell(x + 2, y - 1.5, 5, 2.6), '#eeb4a0'); }
});
// ---- the rest of the castle ----
const CW = 680;
// [x, how wide, how high it stands, how high it stood, roof: 0 flat 1 pointed 2 a dome]
const TOWERS = [
  [[70, 58, 96, 168, 1], [196, 92, 60, 104, 0], [330, 46, 148, 214, 1], [446, 104, 74, 112, 2], [590, 54, 112, 190, 1]],
  [[60, 100, 70, 108, 0], [190, 50, 132, 206, 1], [300, 66, 84, 150, 2], [430, 44, 164, 226, 1], [560, 96, 58, 110, 0]],
  [[84, 48, 124, 200, 1], [210, 110, 66, 122, 2], [356, 56, 106, 182, 1], [480, 60, 76, 120, 0], [608, 48, 142, 216, 1]],
];
const jag = (x0, x1, y, s) => { const n = 5; return Array.from({ length: n * 2 }, (_, i) => { const j = Math.floor(i / 2); const h = y + 26 * hash(s + j * 1.7) * (j / (n - 1) + 0.2); return [lerp(x0, x1, (j + (i % 2)) / n), h]; }); };
const castle = (q) => piece(`db:b:castle:${q}`, [-10, -190, CW + 10, 440], (P) => {
  const X = []; for (let x = -10; x <= CW + 10; x += 10) X.push([x, 10 * Math.sin((x / CW) * TAU + 1) - 6]);
  // the aqueduct that joins it all up, some of its arches down
  for (let i = 0; i < 12; i++) {
    const x = i * (CW / 12) + CW / 24;
    if (hash(q * 5 + i * 2.1) < 0.26) continue;
    const w = CW / 24; const top = -36;
    P.detail(poly([[x - w, 20], [x - w, top], [x + w, top], [x + w, 20], [x + w - 9, 20], [x + w - 9, -10], ...Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * Math.PI; return [x + Math.cos(a) * (w - 9), -10 - Math.sin(a) * (w - 11)]; }), [x - w + 9, 20]]), FARC[1]);
    P.stroke([[x - w, top + 1], [x + w, top + 1]], FARC[0], 2.4);
  }
  for (const [i, [x, w, h, , roof]] of TOWERS[q].entries()) {
    const b = P.detail(poly([[x - w / 2 - 3, 60], [x - w / 2, 10], [x - w / 2, -h + 6], ...jag(x - w / 2, x + w / 2, -h, q * 9 + i), [x + w / 2, 10], [x + w / 2 + 3, 60]]), lin(x - w / 2, 0, x + w / 2, 0, [[0, FARC[2]], [0.6, FARC[1]], [1, FARC[0]]]));
    for (let k = 0; k < 12; k++) P.detail(poly([[x - w / 2 + w * hash(k + i * 3), -h + (h + 40) * hash(k * 2.3 + i)], [x - w / 2 + w * hash(k + i * 3) + 12, -h + (h + 40) * hash(k * 2.3 + i)], [x - w / 2 + w * hash(k + i * 3) + 12, -h + 5 + (h + 40) * hash(k * 2.3 + i)], [x - w / 2 + w * hash(k + i * 3), -h + 5 + (h + 40) * hash(k * 2.3 + i)]]), rgba(k % 2 ? FARC[3] : '#ffe0b8', 0.28), { clip: b });
    P.stroke([[x + w / 2 - 1.4, -h + 30], [x + w / 2 - 1.4, 40]], rgba('#fff0c0', 0.8), 2.6, { clip: b });
    for (let k = 0; k < (w > 80 ? 3 : 1); k++) { const wx = x + (w > 80 ? (k - 1) * 28 : 0); const wy = -h * 0.48; P.detail(poly(cr([[wx - 4.4, wy + 12], [wx - 4.4, wy - 2], [wx, wy - 8], [wx + 4.4, wy - 2], [wx + 4.4, wy + 12]], true, 3)), '#ffdca4'); }
    if (roof !== 0) P.detail(poly([[x - w / 2 - 4, -h * 0.72], [x + w / 2 + 4, -h * 0.72], [x + w / 2 + 2, -h * 0.72 + 6], [x - w / 2 - 2, -h * 0.72 + 6]]), FARC[0], { clip: b });
  }
  const g = P.detail(poly([...X, [CW + 10, 450], [-10, 450]]), lin(0, -14, 0, 120, [[0, '#b8847c'], [1, '#8c6880']]));
  for (let i = 0; i < 34; i++) { const x = CW * hash(i * 1.9 + q * 3); const y = 10 * Math.sin((x / CW) * TAU + 1) - 4; const r = 9 + 9 * hash(i * 2 + q); P.detail(ell(x, y, r, r * 0.72), ['#a87c74', '#b4946c', '#c87c6c'][i % 3]); P.detail(ell(x + r * 0.24, y - r * 0.22, r * 0.7, r * 0.42), ['#d8a484', '#dcc088', '#f0a080'][i % 3]); }
  void g;
});
// one of those towers as it was
const whole = (q, i) => piece(`db:b:mem:${q}:${i}`, [-70, -250, 70, 10], (P) => {
  const [, w, h, H, roof] = TOWERS[q][i];
  const b = roof === 1 ? H - w * 0.9 : roof === 2 ? H - w * 0.46 : H;
  ghostly(P, [[[-w / 2, 0], [-w / 2, -b], [w / 2, -b], [w / 2, 0]]], { fill: 0.3, w: 1.5 });
  if (roof === 1) ghostly(P, [[[-w / 2 - 5, -b], [0, -H], [w / 2 + 5, -b]]], { fill: 0.4, w: 1.5 }); else if (roof === 2) ghostly(P, [Array.from({ length: 13 }, (_, k) => { const a = Math.PI * (1 - k / 12); return [Math.cos(a) * w * 0.48, -b - Math.sin(a) * w * 0.46]; })], { fill: 0.4, w: 1.5 }); else ghostly(P, Array.from({ length: Math.round(w / 16) }, (_, k) => { const x = -w / 2 + k * 16 + 4; return [[x, -b], [x, -b - 8], [x + 8, -b - 8], [x + 8, -b]]; }), { fill: 0.3, w: 1.2 });
  for (const u of [0.35, 0.65]) P.detail(ell(0, -lerp(h * 0.4, b, u), 4, 6), '#ffffff');
});
// ---- the outer walls, overgrown ----
const WW = 520;
const outer = (q) => piece(`db:b:outer:${q}`, [-60, -150, WW + 60, 600], (P) => {
  const n = 13;
  const top = []; for (let i = 0; i < n; i++) { const y = -22 - Math.round(4 * hash(q * 4 + i * 1.3)) * 13; top.push([(i / n) * WW, y], [((i + 1) / n) * WW, y]); }
  top[0][1] = top.at(-1)[1] = -22;
  const b = P.detail(poly([[-4, 610], [-4, -22], ...top, [WW + 4, -22], [WW + 4, 610]]), lin(0, -70, 0, 200, [[0, NEARC[0]], [0.4, NEARC[1]], [1, NEARC[3]]]));
  P.stroke([[-4, -20], ...top.map(([x, y]) => [x, y + 2]), [WW + 4, -20]], rgba('#f8c4a0', 0.7), 3.2, { clip: b });
  for (let j = 0; j < 20; j++) for (let i = 0; i < 12; i++) { if (hash(i * 2.3 + j * 5.1 + q) < 0.55) continue; const x = i * (WW / 12) + (j % 2) * 20; P.detail(poly([[x, -60 + j * 22], [x + 34, -60 + j * 22], [x + 34, -42 + j * 22], [x, -42 + j * 22]]), rgba(hash(i + j) > 0.5 ? '#c08c90' : NEARC[3], 0.22), { clip: b }); }
  // an arch or two you can see the hills through (painted as their light)
  for (const u of [0.3 + 0.1 * q, 0.8 - 0.06 * q]) { const x = WW * u; P.detail(poly(cr([[x - 20, 96], [x - 20, 40], [x, 16], [x + 20, 40], [x + 20, 96]], true, 4)), lin(0, 16, 0, 96, [[0, '#e4a49c'], [1, '#c48c94']])); P.stroke(cr([[x - 22, 90], [x - 22, 40], [x, 13], [x + 22, 40], [x + 22, 90]], false, 5), NEARC[0], 5); }
  // trees leaning on it, and what hangs down it
  for (let i = 0; i < 5; i++) {
    if (hash(q * 7 + i * 1.7) < 0.3) continue;
    const x = 40 + i * 105 + 60 * (hash(q * 3 + i) - 0.5); const R = 30 + 38 * hash(q + i * 2); const y = -14 - 30 * hash(i * 4 + q);
    for (let k = 0; k < 26; k++) { const a = k * 2.4; const d = Math.sqrt(k / 26) * R; const [px, py] = [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7]; const u = clamp((py - y) / R + 0.5 - (px - x) / R * 0.2, 0, 1); P.detail(ell(px, py, 13, 11), GREEN[Math.min(4, 1 + Math.floor(u * 3.4))]); }
    for (let k = 0; k < 7; k++) { const a = -0.3 - k * 0.36; P.detail(ell(x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.58, 8, 5), rgba(GREEN[0], 0.75)); }
    for (let k = 0; k < 3; k++) { const c = cr([[x - 20 + k * 20, y + 20], [x - 24 + k * 22, y + 60], [x - 18 + k * 19, y + 90 + 40 * hash(k + i)]], false, 6); P.stroke(c, GREEN[4], 2); c.forEach(([px, py], e) => { const r = 5.4 * (1 - 0.6 * (e / c.length)); for (const d of [-1, 1]) P.detail(poly(cr([[px, py], [px + d * r * 0.9, py - r * 0.5], [px + d * r * 1.5, py + r * 0.7], [px + d * r * 0.4, py + r * 0.9]], true, 2)), hash(i + q) > 0.6 ? (e % 3 ? '#b05c5c' : '#d88468') : e % 3 ? GREEN[2] : GREEN[1]); }); }
  }
});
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
  // the night laid over each distance in turn, all but the moon (as far as it's clear of the castle)
  const clear = moonClear(rise);
  const dark = (a) => {
    if (night < 0.01) return;
    const [mx, my] = [width * MOON, moonAt(rise)];
    ctx.fillStyle = `rgba(22,20,66,${a * night})`; ctx.beginPath(); ctx.rect(0, 0, width, height); ctx.arc(mx, my, 32.4, 0, TAU); ctx.fill('evenodd');
    if (clear < 1) { ctx.fillStyle = `rgba(22,20,66,${a * night * (1 - clear)})`; ctx.beginPath(); ctx.arc(mx, my, 32.4, 0, TAU); ctx.fill(); }
  };
  put(sky(Math.ceil(width)), 0, 0, 1, height / 360);
  dark(0.7);
  if (night > 0.02) for (let k = 0; k < 60; k++) dot(ctx, mod(k * 83.7 - cam.x * 0.015, width), 4 + 230 * hash(k * 2.9), 0.8 + hash(k * 5), 0.8 + hash(k * 5), rgba('#fff4e0', night * (0.3 + 0.6 * Math.abs(Math.sin(time * (0.4 + 0.5 * hash(k)) + k)))));
  const sunY = 128 + rise * 0.06;
  if (night > 0.02) { ctx.save(); ctx.globalAlpha *= night; put(moon(), width * MOON, moonAt(rise)); ctx.restore(); }
  ctx.save(); ctx.globalAlpha *= 1 - night; put(disc(), width * SUN, sunY, 1.1 + 0.03 * Math.sin(time * 0.4)); ctx.restore();
  for (let k = 0; k < 7; k++) {
    const x = mod(k * 190 + phase(map, `db:cloud${k}`, time, 3 + 3 * hash(k) + (map.live?.wind ? 10 : 0)) - cam.x * 0.03, width + 400) - 200;
    ctx.save(); ctx.globalAlpha *= (0.85 - 0.5 * night); put(cloud(k % 3), x, 22 + 128 * hash(k * 1.9 + 1) + rise * 0.04, 0.7 + 0.7 * hash(k * 3)); ctx.restore();
  }
  // ---- hills ----
  for (const k of [0, 1]) { const f = F[1] * (k ? 1 : 0.6); const go = cam.x * f; for (let i = Math.floor(go / HW); i * HW - go < width; i++) put(hills(k), i * HW - go, (k ? 168 : 138) + rise * f); }
  dark(0.3);
  // birds going home, in no hurry, across the sun
  for (let k = 0; k < 5; k++) { const u = mod(time / 46 + k * 0.026, 1); const x = lerp(-30, width + 30, u) - k * 5; const y = 92 + rise * 0.05 + 9 * Math.abs(k - 2) + 12 * Math.sin(u * 7); const w = 3.6 * Math.sin(time * 6.4 + k * 0.9); line(ctx, [[x - 6, y - w], [x, y], [x + 6, y - w]], rgba('#7c5a80', 0.9), 1.5); }
  // ---- the rest of the castle ----
  {
    const go = cam.x * F[2];
    const y = 192 + rise * F[2];
    for (let k = Math.floor((go - 10) / CW); k * CW - go < width + 10; k++) {
      const x0 = k * CW - go;
      const q = mod(k, 3);
      put(castle(q), x0, y);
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
    for (let k = Math.floor((go - 60) / WW); k * WW - go < width + 60; k++) put(outer(mod(k, 3)), k * WW - go, y);
    dark(0.26);
    // seeds going up past it, lit from behind
    for (let k = 0; k < 16; k++) { const u = mod(time * (0.03 + 0.03 * hash(k)) + hash(k * 3), 1); const x = mod(k * 71 - go + 20 * Math.sin(time * 0.4 + k), width + 40) - 20; const a = Math.sin(Math.PI * u); glow(ctx, x, height * (1 - u), 7, '#ffe8a8', 0.7 * a); dot(ctx, x, height * (1 - u), 1.3, 1.3, rgba('#fffbe0', a)); }
  }
  // the dusk lies over the low part of it all
  { const g = ctx.createLinearGradient(0, height * 0.4, 0, height); g.addColorStop(0, rgba('#f8b890', 0)); g.addColorStop(1, rgba('#f8b890', 0.3 * (1 - night))); ctx.fillStyle = g; ctx.fillRect(0, 0, width, height); }
}
void ease; void mixHex;
