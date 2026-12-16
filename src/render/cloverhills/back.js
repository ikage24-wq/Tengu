// What stands behind Clover Hills: a country sewn together like a quilt, every field its own patch and the hedges the
// stitches, under heaped white clouds that haven't moved since the wind stopped.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, lerp } from '../bossart/kit.js';
import { hash, both, at, glow } from './paint.js';
import { BACK } from './layout.js';

const NONE = { lw: 0.01 };
// ---------- the clouds ----------
// one great heap: round shoulders piled up, its foot flat, blue in its folds
const cloud = (n, w, h) => piece(`ch:cloud:${n}:far`, [-w * 0.62, -h * 1.2, w * 0.62, 14], (P) => {
  const puffs = [];
  for (let k = 0; k < 17; k++) {
    const u = (k + 0.5) / 17;
    const x = (u - 0.5) * w;
    const top = h * (0.34 + 0.66 * Math.sin(Math.PI * u) ** 0.8 * (0.66 + 0.5 * hash(n * 7 + k)));
    for (let y = 8; y < top; y += h * 0.17) puffs.push([x + (hash(k + y + n) - 0.5) * 14, -y, h * (0.13 + 0.09 * hash(k * 3 + y)), y / h]);
  }
  puffs.sort((a, b) => b[3] - a[3]);
  for (const [x, y, r, u] of puffs) P.detail(ell(x, y, r * 1.25, r), rad(x - r * 0.4, y - r * 0.5, r * 1.7, [[0, '#ffffff'], [0.5, mixHex('#fffaf0', '#cfe4f8', 0.5 - 0.5 * u)], [1, mixHex('#b4d4f4', '#e4f0fc', u)]]));
  P.detail(poly([[-w * 0.62, -h * 0.36], [w * 0.62, -h * 0.36], [w * 0.62, 14], [-w * 0.62, 14]]), lin(0, -h * 0.36, 0, 10, [[0, rgba('#9cc8f0', 0)], [1, rgba('#9cc8f0', 0.55)]]), { comp: 'source-atop' });
}, { ...NONE, fade: [-16, 10, 1] });

// ---------- the quilt ----------
const FAR = ['#a8d8b0', '#c4e0a0', '#eee0a0', '#b4d0d8', '#d8c8dc', '#c0e4b8'];
const NEAR = ['#74c060', '#f4d060', '#a4d464', '#e8b450', '#58ac6c', '#e89cb4', '#c8e070', '#b8a0dc'];
// one strip of hills, `w` long: crest(x) its skyline above 0; down to `deep`
function quilt(P, w, deep, { crest, cell, rows, C, haze, seam, seed, tone }) {
  const line = [];
  for (let x = -20; x <= w + 20; x += 12) line.push([x, crest(x)]);
  const s = poly([...line, [w + 20, deep], [-20, deep]]);
  P.detail(s, C[0]);
  const yOf = (x, r) => {
    const u = r / rows;
    return lerp(crest(x), deep, u ** 1.35) + Math.sin(x * 0.011 + r * 1.7 + seed) * 7 * u;
  };
  const xOf = (k, r) => k * cell * (1 + 0.1 * r) + (hash(r * 11 + seed) - 0.5) * cell + Math.sin(k * 2.1 + r) * cell * 0.12 - cell * r * 0.12;
  const cols = Math.ceil(w / cell) + 4;
  const side = (a, b, r) => {
    const out = [];
    for (let i = 0; i <= 6; i++) out.push([lerp(a, b, i / 6), yOf(lerp(a, b, i / 6), r)]);
    return out;
  };
  for (let r = 0; r < rows; r++) for (let k = -2; k < cols; k++) {
    const [a, b] = [xOf(k, r), xOf(k + 1, r)];
    if (b < -20 || a > w + 20) continue;
    const lean = (hash(r + k * 3) - 0.5) * cell * 0.2;
    const pts = [...side(a, b, r), ...side(a + lean, b + lean, r + 1).reverse()];
    const c = C[Math.floor(hash(k * 5.3 + r * 2.7 + seed) * C.length)];
    const cellP = poly(pts);
    const [y0, y1] = [yOf((a + b) / 2, r), yOf((a + b) / 2, r + 1)];
    P.detail(cellP, lin(0, y0, 0, y1, [[0, mixHex(c, '#ffffff', 0.2 * tone)], [1, mixHex(c, '#2c8c74', 0.12 * tone)]]), { clip: s });
    // each patch worked its own way: furrows, dots of stooks, or a checked weave
    const kind = Math.floor(hash(k * 9.1 + r * 4.3 + seed) * 4);
    const dark = rgba(mixHex(c, '#3c6c58', 0.6), 0.4 * tone);
    const pale = rgba('#fffff0', 0.4 * tone);
    if (kind < 2) for (let i = 1; i < 8; i++) {
      const u = i / 8;
      P.stroke(kind ? side(a, b, r + u * 0.96) : [[lerp(a, b, u), yOf(lerp(a, b, u), r)], [lerp(a, b, u) + lean, yOf(lerp(a, b, u) + lean, r + 1)]], i % 2 ? dark : pale, kind ? 1.4 : 1.9, { clip: cellP });
    } else for (let i = 0; i < 5; i++) for (let j = 1; j < 4; j++) {
      const x = lerp(a, b, (i + 0.5 + (j % 2) * 0.4) / 5.4) + (lean * j) / 4;
      const y = yOf(x, r + j / 4);
      if (kind === 2) {
        P.detail(poly([[x - 4, y + 3], [x, y - 6], [x + 4, y + 3]]), mixHex(c, '#d88c38', 0.55 * tone), { clip: cellP });
        P.detail(ell(x + 3, y + 3.6, 6, 1.6), dark, { clip: cellP });
      } else P.detail(ell(x, y, 3.4, 2.6), dark, { clip: cellP });
    }
  }
  // the seams: hedges in short fat stitches
  const stitch = (l, n) => {
    const c = cr(l, false, 4);
    let d = 0;
    let on = [c[0]];
    const out = [];
    for (let i = 1; i < c.length; i++) {
      d += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
      on.push(c[i]);
      if (d > n) {
        if (on.length > 1) out.push(on);
        on = [c[i]];
        d = 0;
      }
    }
    out.forEach((q, i) => {
      if (i % 4 === 3) return;
      const [a, b] = [q[0], q.at(-1)];
      const e = [lerp(a[0], b[0], 0.84), lerp(a[1], b[1], 0.84)];
      P.stroke([a, e], seam[1], seam[2], { clip: s });
      P.stroke([[a[0], a[1] - seam[2] * 0.28], [e[0], e[1] - seam[2] * 0.28]], seam[0], seam[2] * 0.45, { clip: s });
    });
  };
  for (let r = 1; r < rows; r++) {
    const l = [];
    for (let x = -20; x <= w + 20; x += 20) l.push([x, yOf(x, r)]);
    stitch(l, 15);
  }
  for (let r = 0; r < rows; r++) for (let k = -2; k < cols; k++) {
    const x = xOf(k, r);
    if (x < -20 || x > w + 20) continue;
    const lean = (hash(r + k * 3) - 0.5) * cell * 0.2;
    stitch([[x, yOf(x, r)], [x + lean * 0.5, yOf(x + lean * 0.5, r + 0.5)], [x + lean, yOf(x + lean, r + 1)]], 13);
  }
  P.detail(s, lin(0, -110, 0, deep, haze));
  return yOf;
}
// round trees standing along a crest
const tree = (P, x, y, r, c) => {
  P.detail(poly([[x - 1.6, y + 3], [x + 1.6, y + 3], [x + 1.2, y - r], [x - 1.2, y - r]]), c[2]);
  for (const [dx, dy, k] of [[-0.5, -1, 0.75], [0.55, -1.05, 0.72], [0, -1.5, 0.95]]) P.detail(ell(x + dx * r, y + dy * r, r * k, r * k * 0.92), rad(x + dx * r - r * 0.3, y + dy * r - r * 0.4, r * 1.3, [[0, c[0]], [1, c[1]]]));
};
const farCrest = (x) => -62 - 30 * Math.sin(x * 0.0062 + 1) - 14 * Math.sin(x * 0.017);
const nearCrest = (x) => -52 - 34 * Math.sin(x * 0.0071 + 3.6) - 10 * Math.sin(x * 0.019 + 1);
const farRow = (w) => piece(`ch:row:far:${w}`, [0, -140, w, 260], (P) => {
  for (let k = 0; k < w / 64; k++) if (hash(k * 3) > 0.45) tree(P, k * 64 + 40 * hash(k), farCrest(k * 64 + 40 * hash(k)) + 2, 7 + 5 * hash(k + 2), ['#bce0bc', '#8cc4b0', '#80b4b0']);
  quilt(P, w, 260, { crest: farCrest, cell: 92, rows: 5, C: FAR, seed: 3, tone: 0.75, seam: ['#a4d4ac', '#80bca4', 3.4], haze: [[0, rgba('#bfe4f8', 0.5)], [0.5, rgba('#d8f0e4', 0.22)], [1, rgba('#f0f8d8', 0.5)]] });
}, NONE);
const nearRow = (w) => piece(`ch:row:mid:${w}`, [0, -150, w, 400], (P) => {
  for (let k = 0; k < w / 88; k++) if (hash(k * 5 + 1) > 0.4) tree(P, k * 88 + 60 * hash(k), nearCrest(k * 88 + 60 * hash(k)) + 3, 11 + 8 * hash(k + 4), ['#a8dc74', '#5cb06c', '#4c8c6c']);
  quilt(P, w, 400, { crest: nearCrest, cell: 128, rows: 5, C: NEAR, seed: 8, tone: 1, seam: ['#8ccc60', '#3c9464', 6], haze: [[0, rgba('#d8f0ec', 0.36)], [0.5, rgba('#f0f8d4', 0.12)], [1, rgba('#fff4c0', 0.3)]] });
}, NONE);
// the farmhouse on the near hills, its chimney on the left of its roof
const CHIMNEY = [-13, -45];
const house = () => piece('ch:house:mid', [-34, -52, 34, 6], (P) => {
  P.detail(poly([[-17, -30], [-17, -46], [-9, -46], [-9, -30]]), '#e09888');
  P.detail(poly([[-24, 4], [-24, -20], [24, -20], [24, 4]]), lin(-24, 0, 24, 0, [[0, '#fffbec'], [1, '#e8d8d4']]));
  P.detail(poly([[-30, -18], [-18, -38], [18, -38], [30, -18]]), lin(0, -38, 0, -18, [[0, '#f8a078'], [1, '#dc7468']]));
  for (const x of [-15, 9]) P.detail(poly([[x, -13], [x + 7, -13], [x + 7, -5], [x, -5]]), '#6c94b4');
  P.detail(poly([[-4, 4], [-4, -12], [4, -12], [4, 4]]), '#5c9cac');
}, NONE);
const wagon = () => piece('ch:wagon:mid', [-34, -30, 36, 6], (P) => {
  P.detail(poly(cr([[-22, -8], [-21, -20], [-8, -27], [8, -26], [17, -18], [17, -8]], true, 6)), lin(0, -27, 0, -8, [[0, '#ffeca0'], [1, '#ecb84c']]));
  P.detail(poly([[-23, -9], [18, -9], [16, -3], [-21, -3]]), '#c88058');
  P.detail(poly([[17, -7], [34, -5], [34, -3], [17, -5]]), '#a86850');
  P.detail(poly(cr([[25, 4], [24, -8], [28, -12], [32, -18], [36, -13], [33, -9], [34, 4]], true, 5)), '#b88474');
}, NONE);
const wagonWheel = () => piece('ch:wagonwheel:mid', [-6, -6, 6, 6], (P) => {
  P.detail(ell(0, 0, 5, 5), '#8c5444');
  P.detail(ell(0, 0, 3.4, 3.4), '#e8b078');
  for (let k = 0; k < 4; k++) P.stroke([[Math.cos(k * 0.785) * 4, Math.sin(k * 0.785) * 4], [-Math.cos(k * 0.785) * 4, -Math.sin(k * 0.785) * 4]], '#8c5444', 1);
}, NONE);

// ---------- the wheat behind the path ----------
const WHEAT = ['#ffeca0', '#f4c854', '#d89c3c', '#a8703c', '#8c5c34'];
const standing = (x) => Math.sin(x * 0.0058 + 0.6) > -0.1;
const wheatRow = (w) => piece(`ch:row:near:${w}`, [0, -86, w, 420], (P) => {
  const top = (x) => -8 - 9 * Math.sin(x * 0.008) - 4 * Math.sin(x * 0.02);
  const line = [];
  for (let x = -10; x <= w + 10; x += 16) line.push([x, top(x)]);
  const s = poly([...line, [w + 10, 420], [-10, 420]]);
  P.detail(s, lin(0, -20, 0, 420, [[0, '#f8dc88'], [0.12, '#e8bc5c'], [0.4, '#b4c45c'], [1, '#6cb060']]));
  // stubble in rows where it's cut
  for (let r = 0; r < 9; r++) {
    const y = 4 + r * r * 4.4;
    const l = line.map(([x, yy]) => [x, yy + y + 5 + 4 * Math.sin(x * 0.011 + r)]);
    P.stroke(l, rgba('#c88c40', 0.3), 2.4, { clip: s });
    for (let k = 0; k < w / 11; k++) {
      const x = k * 11 + 8 * hash(k + r * 7);
      const yy = top(x) + y + 5 + 4 * Math.sin(x * 0.011 + r);
      P.stroke([[x, yy], [x + 2 * (hash(k) - 0.5), yy - 5 - r * 0.6]], rgba(WHEAT[k % 2 ? 0 : 2], 0.75), 1.3);
    }
  }
  // stooks: six sheaves leaning on one another
  for (let k = 0; k < w / 74; k++) {
    const x = k * 74 + 44 * hash(k * 2.2);
    if (standing(x) || standing(x + 22) || standing(x - 22)) continue;
    const y = top(x) + 14 + 16 * hash(k + 6);
    P.detail(ell(x + 10, y + 1, 26, 4), rgba('#a8783c', 0.4));
    for (let j = -2; j <= 2; j++) {
      const c = mixHex(WHEAT[1], j > 0 ? WHEAT[2] : WHEAT[0], 0.4);
      P.detail(poly(cr([[x + j * 8 - 5, y], [x + j * 4 - 3, y - 22], [x + j * 5.4 - 5, y - 35], [x + j * 5.4 + 5, y - 35], [x + j * 4 + 3, y - 22], [x + j * 8 + 5, y]], true, 5)), lin(0, y - 35, 0, y, [[0, WHEAT[0]], [1, c]]));
      for (let q = -1; q <= 1; q++) P.stroke(cr([[x + j * 8 + q * 3, y], [x + j * 4 + q * 1.4, y - 22], [x + j * 5.4 + q * 3.4, y - 35]], false, 5), rgba(WHEAT[3], 0.4), 1);
    }
    P.stroke([[x - 13, y - 22], [x + 13, y - 22]], '#d8686c', 2.4);
  }
  // and the half of it still standing, thick as fur
  for (let r = 0; r < 4; r++) for (let k = 0; k * 4.6 < w + 20; k++) {
    const x = k * 4.6 + 3 * hash(k + r);
    if (!standing(x)) continue;
    const edge = Math.min(1, (Math.sin(x * 0.0058 + 0.6) + 0.1) * 6);
    const y = top(x) + 4 + r * 15;
    const h = (40 + 15 * hash(k * 1.7 + r)) * (0.6 + 0.4 * edge);
    const lean = (hash(k + 50 + r) - 0.5) * 10;
    P.stroke([[x, y + 14], [x + lean, y - h]], mixHex(WHEAT[r ? 2 : 1], '#b8c45c', 0.25 + 0.3 * hash(k)), 1.8);
    P.detail(ell(x + lean * 1.1, y - h - 4, 2.5, 7, lean * 0.04), mixHex(WHEAT[0], WHEAT[2], 0.15 * r + 0.4 * hash(k * 3)));
  }
  // poppies and cornflowers nobody sowed
  for (let k = 0; k < w / 24; k++) {
    const x = k * 24 + 20 * hash(k * 3.7);
    const y = top(x) + 34 + 40 * hash(k + 1);
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2]]) P.detail(ell(x + dx, y + dy, 3, 2.6), k % 3 ? '#f87060' : '#7c9cf0');
    P.detail(ell(x, y - 0.6, 1.2, 1.2), '#5c3450');
  }
}, NONE);

// the front of it, so heavy in the ear it nods by itself with no wind to push it
const nodding = (n) => piece(`ch:nod:near:${n}`, [-34, -84, 34, 10], (P) => {
  for (let k = 0; k < 11; k++) {
    const x = -24 + k * 4.8 + 3 * hash(k + n);
    const h = 34 + 24 * hash(k * 1.7 + n * 3);
    const lean = (hash(k + n * 5) - 0.5) * 14;
    P.stroke([[x * 0.8, 8], [x + lean * 0.4, -h * 0.5], [x + lean, -h]], mixHex(WHEAT[1], '#b8c45c', 0.2 + 0.3 * hash(k)), 1.8);
    P.detail(ell(x + lean * 1.1, -h - 5, 2.7, 7.4, lean * 0.05), mixHex(WHEAT[0], WHEAT[2], 0.1 + 0.4 * hash(k * 3 + n)));
  }
}, { ...NONE, fade: [-14, 8, 1] });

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
  g.addColorStop(0, '#2c8ce0');
  g.addColorStop(0.5, '#68bcf0');
  g.addColorStop(0.85, '#b8e4f4');
  g.addColorStop(1, '#f0f4d8');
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
  ctx.globalAlpha = 0.25 + 0.75 * day;
  for (const [n, x, up, w, h] of [[1, 60, 30, 190, 70], [2, 400, 6, 270, 118], [3, 820, 34, 200, 66]]) {
    const span = width + 420;
    const px = ((((x - cam.x * BACK[0].f + time * 9 * wind) % span) + span) % span) - 200;
    at(ctx, cloud(n, w, h), px, y(0.06) - up - 44);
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
  for (const [x, w] of [[140, 130], [470, 170], [880, 140]]) glow(ctx, x - cam.x * BACK[1].f + time * 9 * wind % 700, y(BACK[1].f) + 22, w, '#2c7c9c', 0.2 * day, 26);
  const done = strip(nearRow, BACK[2].f);
  // the farmhouse, and the smoke of its kitchen, straight up like a string; the hay wagon on the lane
  for (const hx of [250, 930]) {
    const hy = nearCrest(hx) + 12;
    for (let k = 0; k < 13; k++) {
      const u = ((time * 0.075 + k / 13) % 1);
      const px = hx + CHIMNEY[0] + (wind ? u * u * 90 : Math.sin(u * 5 + time * 0.3) * 1.6 * u);
      glow(ctx, px, hy + CHIMNEY[1] - u * 118, 5 + 8 * u, '#ffffff', 0.75 * (1 - u) * Math.min(1, u * 9));
    }
    at(ctx, house(), hx, hy);
    if (night > 0.05) for (const x of [-11.5, 12.5]) glow(ctx, hx + x, hy - 9, 12, '#ffd870', night);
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
    glow(ctx, x, -42, 44, '#fffbd0', 0.42 * a * day, 17);
  }
  const off = cam.x * BACK[3].f;
  for (let k = Math.floor((off - 40) / 36); k * 36 < off + width + 40; k++) {
    const x = k * 36 + 16 * hash(k * 3.1);
    if (standing(x - 16) && standing(x + 16)) at(ctx, nodding(((k % 5) + 5) % 5), x, 6 - 9 * Math.sin(x * 0.008) - 4 * Math.sin(x * 0.02), Math.sin(time * 1.05 - x * 0.013) * (0.05 + 0.1 * wind) + 0.06 * wind);
  }
  back();
  if (night > 0.02) {
    ctx.fillStyle = `rgba(22,26,92,${0.62 * night})`;
    ctx.fillRect(0, 0, width, height);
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
