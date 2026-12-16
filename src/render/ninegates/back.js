// The far view from the Fox Shrine Path, painted like an old scroll: a paper sky with a red sun and bands of gold cloud,
// mountains in thin ink that fade into mist, the next hill with its own path and its own gates (and somebody's lantern going
// up it), and the near woods in crimson and gold. Nearest last; `f` in layout.js BACK says how much each moves with you.
import { drawPiece } from '../bossart/kit.js';
import { line, dot, vis } from '../livekit.js';
import { phase } from '../phase.js';
import { BACK } from './layout.js';
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, glow, mod, VERM, GOLD, momiji } from './paint.js';

const F = BACK.map((b) => b.f);
const sky = (w) => piece(`shrine:b:sky:${w}`, [0, 0, w, 360], (P) => {
  P.detail(rect(0, 0, w, 360), lin(0, 0, 0, 360, [[0, '#6fa6a6'], [0.26, '#a4c4b0'], [0.5, '#e6dcb4'], [0.72, '#f8d2a2'], [1, '#f2b08c']]));
  // the weave of the paper
  for (let k = 0; k < 150; k++) { const [x, y] = [w * hash(k * 1.7), 360 * hash(k * 2.9)]; const l = 12 + 40 * hash(k * 5); P.stroke([[x, y], [x + l, y + 2 * (hash(k) - 0.5)]], rgba(k % 2 ? '#ffffff' : '#7c7c5c', 0.09), 0.8); }
});
const disc = () => piece('shrine:b:sun', [-60, -60, 60, 60], (P) => {
  P.detail(ell(0, 0, 56, 56), rad(0, 0, 56, [[0, rgba('#ffe0a8', 0.7)], [0.62, rgba('#ffd09a', 0.5)], [1, rgba('#ffd09a', 0)]]));
  const s = P.detail(ell(0, 0, 33, 33), lin(0, -33, 0, 33, [[0, '#e4503c'], [1, '#f2805c']]));
  for (let k = 0; k < 9; k++) P.stroke([[-34, -26 + k * 7], [34, -27 + k * 7 + 2 * hash(k)]], rgba('#ffd0a0', 0.16), 1.6, { clip: s });
});
export const moon = () => piece('shrine:b:moon', [-70, -70, 70, 70], (P) => {
  P.detail(ell(0, 0, 66, 66), rad(0, 0, 66, [[0, rgba('#e8f4ff', 0.5)], [0.5, rgba('#bcdcf4', 0.3)], [1, rgba('#bcdcf4', 0)]]));
  const s = P.detail(ell(0, 0, 32, 32), lin(-20, -30, 20, 30, [[0, '#ffffff'], [1, '#dfe6e0']]));
  for (const [x, y, r] of [[-9, -8, 8], [9, 6, 10], [-12, 13, 5], [12, -15, 4]]) P.detail(ell(x, y, r, r * 0.8), rgba('#a8bcc4', 0.34), { clip: s, blur: 1 });
});
// a bank of gold cloud: long bars with round ends, each reaching out past the next
const cloud = (k) => piece(`shrine:b:cloud${k}`, [-190, -40, 190, 44], (P) => {
  const bars = [[[-130, -26, 150], [-168, -10, 290], [-90, 6, 250], [-30, 22, 120]], [[-60, -24, 190], [-150, -8, 260], [-176, 8, 220]], [[-100, -18, 120], [-150, -2, 310], [-40, 14, 170], [-96, 28, 110]]][k];
  const path = new Path2D();
  for (const [x, y, w] of bars) path.roundRect(x, y - 9, w, 18, 9);
  P.add(path, lin(0, -36, 0, 38, [[0, '#fff0bc'], [0.5, '#f4d084'], [1, '#e2ac62']]), true, { lw: 1.9, lc: rgba('#b07c48', 0.75) });
  for (const [x, y, w] of bars) { P.stroke(cr([[x + 8, y - 5.6], [x + w * 0.4, y - 6.4], [x + w - 12, y - 5.6]], false, 4), rgba('#fffbe0', 0.9), 1.5, { clip: path }); P.stroke(cr([[x + 14, y + 5.4], [x + w * 0.6, y + 6], [x + w - 16, y + 5]], false, 4), rgba('#c48c4c', 0.35), 1.3, { clip: path }); }
  // flakes of gold leaf
  for (let i = 0; i < 24; i++) P.detail(ell(-160 + 320 * hash(i * 1.9 + k), -32 + 66 * hash(i * 2.7 + k), 1 + hash(i), 0.8 + 0.7 * hash(i * 3)), rgba('#fffbe4', 0.75), { clip: path });
});
// ---- mountains, in one wet wash each: dark along the top, gone by the bottom ----
const MW = 560;
const PEAKS = [[[70, 96, 100], [206, 136, 104], [360, 106, 110], [500, 124, 96]], [[40, 70, 60], [128, 118, 74], [236, 66, 62], [330, 96, 58], [416, 132, 70], [512, 74, 58]]];
// one peak: (0, 0) the middle of its foot
const peak = (q, i) => piece(`shrine:b:peak${q}:${i}`, [-PEAKS[q][i][2] * 2 - 4, -PEAKS[q][i][1] - 20, PEAKS[q][i][2] * 2 + 4, 64], (P) => {
  const [, h, w] = PEAKS[q][i];
  const C = q ? '#4c7c80' : '#86aaa4';
  const top = [];
  for (let k = 0; k <= 14; k++) { const u = (k / 14) * 2 - 1; top.push([u * w * 1.15, -h * (1 - Math.abs(u) ** 1.35) * (1 - 0.05 * Math.sin(k * 2.3 + i * 1.7)) + 4 * Math.sin(k * 3.1 + i)]); }
  const wash = (a) => lin(0, -h, 0, 46, [[0, rgba(C, a)], [0.5, rgba(C, a * 0.52)], [1, rgba(C, 0)]]);
  const m = P.detail(poly([...cr(top, false, 4), ...cr([[w * 1.15, 0], [w * 1.42, 18], [w * 1.95, 56]], false, 4), [-w * 1.95, 56], ...cr([[-w * 1.95, 56], [-w * 1.42, 18], [-w * 1.15, 0]], false, 4)]), wash(q ? 0.8 : 0.66));
  // the brush dragged down its sides, nearly dry
  for (let k = 0; k < 13; k++) { const u = (k / 12) * 1.7 - 0.85; const y = -h * (1 - Math.abs(u) ** 1.35); const l = 22 + 40 * hash(k + i * 5); P.detail(poly(ribbon([[u * w * 1.1, y + 4], [u * w * 1.22 + 3, y + l * 0.5], [u * w * 1.3, y + l]], (v) => (2.6 + 3 * hash(k * 3 + i)) * (1 - v * 0.8), { n: 4 })), lin(0, y, 0, y + l, [[0, rgba(mixHex(C, '#24444c', 0.4), 0.28)], [1, rgba(C, 0)]]), { clip: m }); }
  if (q) for (const u of [-0.5, -0.2, 0.3, 0.55]) { const px = u * w; const y = -h * (1 - Math.abs(u) ** 1.35) + 3; P.stroke([[px, y], [px + 1, y - 9]], rgba('#24444c', 0.7), 1.3); for (const e of [0, 1, 2]) P.detail(ell(px + (e % 2 ? 3 : -2), y - 5 - e * 3, 4.6 - e, 1.5), rgba('#2c5450', 0.72)); }
});
// ---- the next hill: somebody else's path up it, and somebody else's gates ----
const HW = 620;
const PATH = [[[70, 40], [170, 14], [260, 26], [350, -14], [300, -42], [390, -70], [470, -84]], [[40, 34], [150, 20], [230, -10], [200, -36], [300, -62], [360, -60]]];
const CREST = [[[0, 26], [90, 4], [200, -36], [330, -74], [470, -96], [560, -50], [HW, 26]], [[0, 26], [110, -12], [230, -56], [360, -78], [470, -42], [560, 4], [HW, 26]]];
const hillside = (q) => piece(`shrine:b:next${q}`, [-6, -170, HW + 6, 330], (P) => {
  const top = cr(CREST[q], false, 10);
  const b = P.detail(poly([[-4, 26], ...top, [HW + 4, 26], [HW + 4, 330], [-4, 330]]), lin(0, -90, 0, 260, [[0, '#8cb094'], [0.4, '#6c9488'], [1, '#4c7478']]));
  P.stroke(top.map(([x, y]) => [x, y + 2.4]), rgba('#d8e4b0', 0.7), 3, { clip: b });
  for (let k = 0; k < 70; k++) { const [x, y] = [HW * hash(k * 1.9 + q), -90 + 260 * hash(k * 3.1 + q)]; const c = hash(k * 5 + q); const r = 7 + 9 * hash(k * 7); P.detail(ell(x, y, r, r * 0.66), rgba(c > 0.8 ? '#e08c5c' : c > 0.66 ? '#e4bc6c' : c > 0.4 ? '#5c8878' : '#84a888', 0.66), { clip: b }); P.detail(ell(x - r * 0.2, y - r * 0.26, r * 0.6, r * 0.26), rgba('#f0ecc0', 0.28), { clip: b }); }
  P.stroke(cr(PATH[q], false, 8), rgba('#f4e8c4', 0.85), 3.6, { clip: b });
  // its gates, small as matchsticks
  const l = cr(PATH[q], false, 8);
  for (let k = 3; k < l.length - 2; k += 5) { const [x, y] = l[k]; const s = 1.1 - 0.4 * (k / l.length); P.stroke([[x - 5 * s, y + 1], [x - 4.4 * s, y - 10 * s]], '#c4503c', 1.8 * s); P.stroke([[x + 5 * s, y + 1], [x + 4.4 * s, y - 10 * s]], '#c4503c', 1.8 * s); P.stroke([[x - 7.6 * s, y - 11.4 * s], [x, y - 10.4 * s], [x + 7.6 * s, y - 11.4 * s]], '#a43c3c', 2.4 * s); P.stroke([[x - 5.6 * s, y - 7 * s], [x + 5.6 * s, y - 7 * s]], '#d4604a', 1.4 * s); }
  // a pagoda at the top of one
  if (q === 0) for (let k = 0; k < 4; k++) { const [x, y] = [482, -90 - k * 13]; const w = 17 - k * 2.6; P.detail(rect(x - w * 0.62, y - 10, w * 1.24, 12), '#c8785c'); P.detail(poly(cr([[x - w - 5, y - 6], [x - w * 0.5, y - 12], [x + w * 0.5, y - 12], [x + w + 5, y - 6], [x, y - 8]], true, 4)), '#3f6468'); if (k === 3) P.stroke([[x, y - 12], [x, y - 26]], '#3f6468', 1.8); }
});
// ---- the near woods ----
const WW = 540;
const WOODS = [['#e88c54', '#c85c48', '#9c4048', '#6c2f42'], ['#f0c468', '#d4944c', '#a86c48', '#744a44'], ['#7ca884', '#4c7c70', '#345c5e', '#26464e']];
const woods = (q) => piece(`shrine:b:woods${q}`, [-70, -190, WW + 70, 640], (P) => {
  const b = P.detail(rect(-2, 10, WW + 4, 640), lin(0, 10, 0, 340, [[0, '#4c6c68'], [0.4, '#33525a'], [1, '#22394a']]));
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 60 + 22 * (hash(i * 2.3 + q) - 0.5);
    const kind = Math.floor(hash(i * 3.7 + q * 5) * 3);
    const C = WOODS[kind];
    const h = 76 + 64 * hash(i * 1.3 + q * 3);
    P.detail(poly(ribbon([[x, 40], [x + 5 * (hash(i) - 0.5), -h * 0.3], [x, -h * 0.7]], (u) => 12 - 7 * u, { n: 5 })), '#4c3a44');
    if (kind === 2) {
      // a cedar, in tiers
      for (let k = 6; k >= 0; k--) { const y = -h - 24 + k * ((h + 40) / 6.4); const w = 9 + k * 6.6; const s = P.detail(poly(cr([[x, y - 16], [x + w * 0.7, y + 4], [x + w, y + 14], [x + w * 0.4, y + 11], [x, y + 15], [x - w * 0.4, y + 11], [x - w, y + 14], [x - w * 0.7, y + 4]], true, 4)), lin(x - w, 0, x + w, 0, [[0, C[0]], [0.45, C[1]], [1, C[2]]])); P.detail(ell(x - w * 0.3, y + 2, w * 0.3, 2.4, -0.4), rgba('#d8e8b4', 0.3), { clip: s }); }
      continue;
    }
    const r = 30 + 22 * hash(i * 5 + q);
    for (let k = 0; k < 24; k++) { const a = k * 2.4; const d = Math.sqrt(k / 24) * r; const [px, py] = [x + Math.cos(a) * d * 1.15, -h + Math.sin(a) * d * 0.72]; const u = clamp((py + h) / r * 0.7 + 0.46 - (px - x) / r * 0.2, 0, 1); P.detail(ell(px, py, r * 0.4, r * 0.31), C[Math.min(3, Math.floor(u * 4))]); }
    for (let k = 0; k < 20; k++) { const a = hash(k * 3 + i) * TAU; const d = r * hash(k * 5 + i); P.detail(momiji(x + Math.cos(a) * d, -h + Math.sin(a) * d * 0.7, 4, a), rgba(k % 2 ? C[0] : C[2], 0.7)); }
  }
  // the undergrowth they stand in
  for (let i = 0; i < 26; i++) { const x = (i / 26) * WW; const r = 18 + 14 * hash(i * 3 + q); const y = 14 + 9 * hash(i + q); P.detail(ell(x, y, r, r * 0.7), [['#6c8c74', '#54786c', '#b8644c'][i % 3]][0]); P.detail(ell(x - 4, y - r * 0.36, r * 0.5, r * 0.18), rgba('#f0dca0', 0.34)); }
  for (let k = 0; k < 40; k++) { const [x, y] = [WW * hash(k * 1.1 + q), 40 + 260 * hash(k * 2.3 + q)]; P.detail(ell(x, y, 22, 8), rgba('#547874', 0.24), { clip: b }); }
});
export const farPieces = () => [disc(), moon(), ...[0, 1, 2].map((k) => cloud(k)), ...PEAKS.flatMap((l, q) => l.map((_, i) => peak(q, i))), hillside(0), hillside(1), woods(0), woods(1), woods(2)];

const SUN = 0.7;
export const MOON = 0.28;
export const moonAt = (rise) => 42 + rise * 0.028;

// `feast`: how much of a festival night it is (index.js): then it's night over the hills, whatever the time is
export function drawFar(ctx, cam, width, height, time, map, L, feast = 0) {
  const night = Math.max(map.night ?? 0, 0.92 * feast);
  const rise = L.H - height - cam.y; // how far the camera has climbed
  const put = (pc, x, y, s = 1, sy = s) => { ctx.save(); ctx.translate(x, y); if (s !== 1 || sy !== 1) ctx.scale(s, sy); drawPiece(ctx, pc, 'line'); drawPiece(ctx, pc, 'fill'); ctx.restore(); };
  const dark = (a) => {
    if (night < 0.01) return;
    const [mx, my] = [width * MOON, moonAt(rise)];
    ctx.fillStyle = `rgba(14,30,62,${a * night})`; ctx.beginPath(); ctx.rect(0, 0, width, height); ctx.arc(mx, my, 31.4, 0, TAU); ctx.fill('evenodd');
  };
  put(sky(Math.ceil(width)), 0, 0, 1, height / 360);
  dark(0.74);
  if (night > 0.02) for (let k = 0; k < 50; k++) dot(ctx, mod(k * 83.7 - cam.x * 0.015, width), 4 + 190 * hash(k * 2.9), 0.7 + hash(k * 5), 0.7 + hash(k * 5), rgba('#fff8e0', night * (0.3 + 0.6 * Math.abs(Math.sin(time * 0.8 + k)))));
  if (night > 0.02) { ctx.save(); ctx.globalAlpha *= night; put(moon(), width * MOON, moonAt(rise)); ctx.restore(); }
  ctx.save(); ctx.globalAlpha *= 1 - night; put(disc(), width * SUN, 92 + rise * 0.05, 1 + 0.02 * Math.sin(time * 0.4)); ctx.restore();
  // ---- the mountains, and the mist between them ----
  const blow = map.live?.wind ? 1 : 0;
  const mist = (y, n, r, c, a, sp, key) => { const go = phase(map, `ng:mist${key}`, time, sp * (1 + 5 * blow)); for (let k = 0; k < n; k++) { const x = mod(k * (width + 2 * r) / n + 60 * hash(k + y) + go, width + 2 * r) - r; glow(ctx, x, y + 8 * Math.sin(time * 0.3 + k * 2), r, c, a, r * 0.2); } };
  for (const k of [0, 1]) {
    const f = F[1] * (k ? 1 : 0.5);
    const go = cam.x * f;
    for (let i = Math.floor(go / MW) - 1; i * MW - go < width + MW; i++) PEAKS[k].forEach(([x, , w], n) => { const px = x + i * MW - go; if (px > -w * 2 && px < width + w * 2) put(peak(k, n), px, (k ? 212 : 188) + rise * f); });
    mist((k ? 218 : 196) + rise * f, 4, 150, '#fff2d4', 0.5 * (1 - 0.8 * night), k ? 5 : -3, k);
  }
  // gold clouds, in front of the peaks and behind them: that's how you know how big they are
  for (let k = 0; k < 6; k++) {
    const x = mod(k * 211 + phase(map, `ng:cloud${k}`, time, (k % 2 ? -1 : 1) * (2.4 + 2.2 * hash(k)) + blow * 12) - cam.x * (0.02 + 0.016 * (k % 3)), width + 460) - 230;
    ctx.save(); ctx.globalAlpha *= 0.96 - 0.6 * night; put(cloud(k % 3), x, [34, 150, 62, 196, 12, 112][k] + rise * (0.03 + 0.012 * (k % 3)), 0.6 + 0.44 * hash(k * 3 + 1)); ctx.restore();
  }
  dark(0.3);
  // cranes going over
  for (let k = 0; k < 3; k++) {
    const u = mod(time / 52 + k * 0.03, 1);
    const [x, y] = [lerp(width + 40, -40, u) + k * 30, 70 + rise * 0.04 + k * 9 + 10 * Math.sin(u * 6)];
    const w = Math.sin(time * 3 + k * 0.7);
    // neck out in front, legs out behind, and two long wings
    const wing = (dx, q, s) => {
      const r = (px, py) => [x + dx + px * s, y - py * (q * 0.95 + 0.05) * s];
      const path = (pts) => { ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.quadraticCurveTo(...pts[1], ...pts[2]); ctx.quadraticCurveTo(...pts[3], ...pts[4]); ctx.closePath(); ctx.fill(); };
      ctx.fillStyle = '#3c4c58'; path([r(1, 1), r(4, 16), r(10, 25), r(12, 12), r(9, 0)]);
      ctx.fillStyle = '#fffdf4'; path([r(-1, 0), r(1, 14), r(8, 21), r(8, 10), r(7, 0)]);
    };
    wing(1.5, w, 0.86);
    line(ctx, [[x + 6, y + 0.4], [x + 17, y + 1.6 - w]], '#3c4c58', 1.1);
    ctx.fillStyle = '#fffdf4'; ctx.beginPath(); ctx.ellipse(x + 2, y, 7, 2.5, 0.05, 0, TAU); ctx.fill();
    line(ctx, [[x - 3, y - 0.4], [x - 8, y - 1.6], [x - 13, y - 1.2]], '#fffdf4', 1.7);
    line(ctx, [[x - 13, y - 1.2], [x - 17, y - 0.6]], '#3c4c58', 1);
    dot(ctx, x - 13, y - 2.2, 1.5, 0.9, '#e0402c');
    wing(-1, w, 1);
  }
  // ---- the next hill ----
  {
    const go = cam.x * F[2];
    const y = 218 + rise * F[2];
    for (let i = Math.floor(go / HW); i * HW - go < width; i++) {
      const q = mod(i, 2);
      const x = i * HW - go;
      put(hillside(q), x, y);
      // a lantern going up the path: it stops at every gate
      const l = cr(PATH[q], false, 8);
      const s = mod(time * 0.045 + q * 0.5, 1) * (l.length - 2);
      const n = Math.floor(s / 5);
      const e = clamp(((s % 5) / 5) * 1.6, 0, 1);
      const v = Math.min(l.length - 2, (n + e) * 5);
      const [a, b] = [l[Math.floor(v)], l[Math.min(l.length - 1, Math.floor(v) + 1)]];
      const p = [lerp(a[0], b[0], v % 1), lerp(a[1], b[1], v % 1)];
      const fade = Math.min(1, s / 3, (l.length - 2 - s) / 3);
      if (vis({ x: 0 }, width, x + p[0] - 20, x + p[0] + 20)) { glow(ctx, x + p[0], y + p[1] - 4, 15, '#ffd080', 0.9 * fade); dot(ctx, x + p[0], y + p[1] - 4, 1.8, 2.2, rgba('#fffbe0', fade)); }
    }
    mist(y + 66, 5, 170, '#f8eac8', 0.46 * (1 - 0.8 * night), 7, 2);
  }
  dark(0.34);
  // ---- the near woods ----
  {
    const go = cam.x * F[3];
    const y = 236 + rise * F[3];
    if (y - 190 < height) for (let i = Math.floor((go - 70) / WW); i * WW - go < width + 70; i++) { const s = 0.006 * Math.sin(time * 0.7 + i); ctx.save(); ctx.transform(1, 0, s, 1, 0, 0); put(woods(mod(i, 3)), i * WW - go - s * y, y); ctx.restore(); }
    mist(y + 22, 5, 190, '#e8e4cc', 0.3 * (1 - 0.8 * night), 9, 3);
    for (let k = 0; k < 9; k++) { const u = mod(time * (0.05) + k * 0.171, 1); const x = mod(k * 97 - go + 30 * Math.sin(u * 6 + k) + u * 40 * (1 + 6 * blow), width + 20) - 10; dot(ctx, x, y - 100 + u * 130, 2.4, 1.5, rgba(k % 2 ? VERM[1] : GOLD[2], 0.8 * Math.sin(Math.PI * u)), u * 9 + k); }
  }
  dark(0.34);
}
