// The Whispering Glade's far view (layout.js BACK), far to near: morning light with mist winding itself into curls, pale
// hills of bluebells where white trees stand in pairs with their heads together, giant flowers on the next hill that look
// out at you and duck when you move, and the bluebell bank behind the path.
import { phase } from '../phase.js';
import { dot, toward } from '../livekit.js';
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, smooth, both, glow, walk, curl, fluff } from './paint.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
const mod = (v, n) => ((v % n) + n) % n;
const O = { out: '#8a80c8', lw: 1.3 };

const sky = (w, glad) => piece(`gl:sky:${w}:${glad ? 1 : 0}:far`, [-4, -4, w + 4, 364], (P) => {
  P.detail(rect(-4, -4, w + 8, 368), lin(0, 0, 0, 360, glad ? [[0, '#ffe2c8'], [0.36, '#ffeed8'], [0.7, '#f4dcf0'], [1, '#d4c8f8']] : [[0, '#d2cdf6'], [0.36, '#e8dcf4'], [0.66, '#fbecdc'], [1, '#dcd0f6']]));
  P.detail(ell(w * 0.46, 170, w * 0.5, 190), rad(w * 0.46, 170, w * 0.42, [[0, rgba('#fffbe4', 0.95)], [0.5, rgba('#fff4dc', 0.5)], [1, rgba('#fff4dc', 0)]]));
}, O);

// a wisp of mist that has wound its end up
const wisp = (k) => piece(`gl:wisp:${k}:far`, [-170, -64, 150, 56], (P) => {
  const r = [34, 26, 42][k];
  const c = [...cr([[-160, 20 - k * 4], [-100, 12], [-40, 22 - k * 8], [10, 18]], false, 10), ...curl(10, 18, r, -0.06, -1, 1.5, 50).slice(1)];
  const w = (u) => (4 + 17 * Math.sin(Math.PI * clamp(u * 0.94, 0, 1)) ** 0.8) * (u > 0.5 ? 1 - 0.76 * ((u - 0.5) / 0.5) : 1);
  P.detail(poly(ribbon(c.map(([x, y]) => [x + 2, y + 5]), (u) => w(u) * 1.05, { n: 1 })), rgba('#a89ce0', 0.4));
  const b = P.detail(poly(ribbon(c, w, { n: 1 })), lin(0, -50, 0, 40, [[0, '#ffffff'], [1, '#efe4fa']]));
  P.stroke(c.map(([x, y]) => [x + 1, y + 3]), rgba('#c8b8ec', 0.7), 2.6, { clip: b });
}, O);

// ---------- the pale hills ----------
const FW = 380;
const hillTop = (k, x) => -22 * Math.sin((x / FW) * Math.PI) ** 2 * (0.6 + 0.4 * hash(k)) - 5 * Math.sin((x / FW) * TAU * 2);
const farhill = (k) => piece(`gl:farhill:${k}:far`, [-4, -60, FW + 4, 190], (P) => {
  const X = Array.from({ length: 40 }, (_, i) => -8 + ((FW + 16) * i) / 39);
  const top = X.map((x) => [x, hillTop(k, clamp(x, 0, FW))]);
  const b = P.detail(poly([...top, [FW + 8, 200], [-8, 200]]), lin(0, -30, 0, 120, [[0, '#cdc6f6'], [0.5, '#b8b0f0'], [1, '#a8a2e8']]));
  // the bluebells on it, in drifts: rows of small strokes, paler the higher
  for (let r = 0; r < 7; r++) { const y = 8 + r * 15; const pts = X.map((x) => [x, hillTop(k, clamp(x, 0, FW)) * (1 - r / 9) + y + 3 * Math.sin(x * 0.05 + r * 2) * Math.sin((clamp(x, 0, FW) / FW) * Math.PI)]); P.stroke(pts, rgba(r % 2 ? '#e2dcff' : '#948ce4', 0.34), 4 + r * 0.7, { clip: b }); }
  for (let i = 0; i < 90; i++) { const x = 6 + (FW - 12) * hash(i * 1.3 + k); const y = hillTop(k, x) + 6 + 92 * hash(i * 2.7 + k); P.detail(ell(x, y, 2 + 2 * hash(i), 1.5), rgba(i % 3 ? '#e8e2ff' : '#8c84e0', 0.55), { clip: b }); }
  P.stroke(top, rgba('#f0ecff', 0.8), 2.4, { clip: b });
}, O);
// a white tree, its foot at (0, 0), its head bent `d` way: the tips of its boughs curl
const fartree = (k) => piece(`gl:fartree:${k}:far`, [-74, -232, 84, 8], (P) => {
  const h = 128 + 20 * (k % 3);
  const c = cr([[0, 8], [2, -h * 0.34], [-4, -h * 0.62], [10, -h * 0.9]], false, 8);
  P.detail(poly(ribbon(c, (u) => 11 - 6 * u, { n: 1 })), lin(-6, 0, 6, 0, [[0, '#ffffff'], [1, '#d4cbf2']]));
  for (const [x, y, d, r] of [[-3, -h * 0.5, -1, 9], [0, -h * 0.6, 1, 10], [-3, -h * 0.4, 1, 7]]) { const q = [[x, y], ...curl(x + d * 16, y - 14, r, d > 0 ? -0.7 : Math.PI + 0.7, d, 1.2, 18)]; P.stroke(q, '#e6defa', 3.2); }
  const C = [['#fffdf0', '#fdeccc', '#f4ccc0', '#d4b0d4'], ['#fbfff0', '#e4f2cc', '#bcdcc4', '#a0b8d8'], ['#fffaff', '#f4dcf4', '#dcbcec', '#b8a0e0']][k % 3];
  for (const [x, y, r] of [[-26, -h * 0.82, 25], [36, -h * 0.8, 26], [6, -h * 1.04, 34], [8, -h * 0.76, 26]]) {
    const b = P.detail(fluff(x, y, r, x, 9), rad(x - r * 0.36, y - r * 0.46, r * 1.8, [[0, C[0]], [0.4, C[1]], [0.8, C[2]], [1, C[3]]]));
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + x; const [hx, hy, q] = [x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.42, r * (0.26 + 0.1 * hash(i + x))]; P.detail(fluff(hx, hy + 2, q, i, 6), rgba(C[3], 0.2), { clip: b }); P.detail(fluff(hx, hy, q, i, 6), rad(hx - q * 0.3, hy - q * 0.5, q * 1.4, [[0, C[0]], [1, rgba(C[1], 0.1)]]), { clip: b }); }
  }
}, O);

// ---------- the giant flowers that peep ----------
const SIL = { stem: ['#8fc0b0', '#6ea4a4', '#5a8c9c'], line: '#6a70b4' };
const peeper = (k) => piece(`gl:peeper:${k}:mid`, [-62, -196, 78, 10], (P) => {
  const st = (pts, w) => { const c = cr(pts, false, 8); P.add(poly(ribbon(c, (u) => w * (1 - 0.4 * u), { n: 1 })), lin(-10, 0, 10, 0, [[0, SIL.stem[0]], [1, SIL.stem[1]]]), true, { lc: SIL.line, lw: 1.4 }); return c; };
  const lf = (x, y, l, w, a, b) => { const m = Array.from({ length: 8 }, (_, i) => { const u = i / 7; const q = a + b * u; return [x + Math.cos(q) * l * u, y + Math.sin(q) * l * u]; }); P.add(poly(ribbon(m, (u) => w * Math.sin(Math.PI * (0.08 + 0.92 * u)) + 0.5, { n: 2 })), lin(0, y - l, 0, y, [[0, SIL.stem[0]], [1, SIL.stem[2]]]), true, { lc: SIL.line, lw: 1.3 }); P.stroke(m, rgba('#d4f0dc', 0.5), 1.2); };
  for (const [a, b] of [[-2.5, 0.7], [-0.6, -0.7], [-2, -0.3]]) lf(0, 6, 56, 17, a, b);
  if (k === 0) { // a fiddlehead, wound up tight
    const c = [...cr([[0, 8], [-5, -60], [-2, -128]], false, 10), ...curl(-2, -128, 30, -1.5, 1, 1.9, 60).slice(1)];
    for (const [x, y, nx, ny, d] of walk(c, 9)) if (d > 70) P.detail(ell(x - nx * 8, y - ny * 8, 5.4, 2.4, Math.atan2(ny, nx)), SIL.stem[1]);
    P.add(poly(ribbon(c, (u) => 13 - 8 * u, { n: 1 })), lin(0, -180, 0, 0, [[0, '#b4dcc0'], [1, SIL.stem[1]]]), true, { lc: SIL.line, lw: 1.5 });
  } else if (k === 1) { // a great hanging bell on a hook
    const c = st([[0, 8], [4, -70], [0, -140], [20, -172], [42, -156], [44, -138]], 11);
    void c;
    const b = P.add(smooth([[34, -140], [54, -140], [64, -118], [64, -94], [76, -74], [58, -80], [46, -70], [32, -80], [14, -72], [24, -94], [24, -118]], 5), lin(0, -140, 0, -70, [[0, '#8a84e0'], [1, '#c4bcfc']]), true, { lc: SIL.line, lw: 1.5 });
    for (const u of [34, 45, 56]) P.stroke([[u, -138], [u + (u - 45) * 0.6, -78]], rgba('#f0ecff', 0.5), 2, { clip: b });
  } else if (k === 2) { // a trumpet looking over
    st([[0, 8], [-6, -60], [6, -112], [2, -132]], 11);
    const b = P.add(poly(cr([[-4, -126], [-8, -146], [-30, -166], [-38, -176], [-16, -184], [10, -186], [34, -180], [44, -168], [26, -160], [10, -142], [8, -126]], true, 5)), lin(0, -186, 0, -126, [[0, '#ffe8e0'], [1, '#e8b4cc']]), true, { lc: SIL.line, lw: 1.5 });
    P.add(ell(3, -174, 34, 10, 0.1), lin(0, -184, 0, -164, [[0, '#f0a4bc'], [1, '#fff0e8']]), true, { lc: SIL.line, lw: 1.3 });
    P.detail(ell(4, -173, 17, 5, 0.1), '#b06c9c'); void b;
  } else { // two small ones with their heads together
    for (const [d, h] of [[-1, 104], [1, 120]]) { const c = st([[d * 4, 8], [d * 20, -h * 0.5], [d * 18, -h * 0.9], [d * 8, -h]], 8); const [x, y] = c.at(-1); const b = P.add(smooth([[x + d * 4, y + 4], [x + d * 10, y - 12], [x - d * 4, y - 26], [x - d * 14, y - 14], [x - d * 10, y]], 5), d < 0 ? '#f8dca8' : '#e8c0f0', true, { lc: SIL.line, lw: 1.4 }); P.detail(ell(x - d * 7, y - 14, 4, 8, d * 0.4), rgba('#ffffff', 0.5), { clip: b }); }
  }
}, O);
const MW = 340;
const midTop = (k, x) => -16 * Math.sin((x / MW) * Math.PI) ** 2 * (0.7 + 0.5 * hash(k * 3 + 1));
const midhill = (k) => piece(`gl:midhill:${k}:mid`, [-4, -40, MW + 4, 210], (P) => {
  const X = Array.from({ length: 58 }, (_, i) => -8 + ((MW + 16) * i) / 57);
  const at = (x) => midTop(k, clamp(x, 0, MW));
  const b = P.detail(poly([...X.map((x) => [x, at(x)]), [MW + 8, 220], [-8, 220]]), lin(0, -20, 0, 120, [[0, '#a69eee'], [0.4, '#8a82e2'], [1, '#716ad0']]));
  for (let i = 0; i < 150; i++) { const x = 5 + (MW - 10) * hash(i * 1.7 + k); const y = at(x) + 2 + 104 * hash(i * 3.1 + k) ** 1.2; const s = 2 + (y - at(x)) * 0.03; P.detail(ell(x, y, s * 1.1, s * 1.3), rgba(i % 4 ? '#b8b0fa' : '#e0d8ff', 0.7), { clip: b }); P.stroke([[x, y + s], [x + 1, y + s * 3]], rgba('#5a9c98', 0.5), 1.2, { clip: b }); }
  for (const x of X) { const h = hash(x * 0.7 + k); P.stroke([[x, at(x) + 3], [x + (h - 0.5) * 6, at(x) - 4 - 6 * h]], h > 0.5 ? '#7ab8a8' : '#8ac8b0', 1.8); if (h > 0.55) P.detail(ell(x + (h - 0.5) * 6, at(x) - 5 - 6 * h, 2.6, 3), h > 0.8 ? '#d8d0ff' : '#948cf0'); }
}, O);

// ---------- the bank behind the path ----------
const BW = 300;
const bankTop = (k, x) => -18 * Math.sin((x / BW) * Math.PI) ** 2 * (0.6 + 0.6 * hash(k * 5 + 2));
const bank = (k) => piece(`gl:bank:${k}:near`, [-4, -60, BW + 4, 230], (P) => {
  const X = Array.from({ length: 76 }, (_, i) => -6 + ((BW + 12) * i) / 75);
  const at = (x) => bankTop(k, clamp(x, 0, BW));
  const b = P.detail(poly([...X.map((x) => [x, at(x)]), [BW + 8, 240], [-8, 240]]), lin(0, -20, 0, 150, [[0, '#5c8c94'], [0.3, '#4c6c94'], [1, '#463e84']]));
  for (let i = 0; i < 190; i++) {
    const x = 6 + (BW - 12) * hash(i * 1.9 + k);
    const v = hash(i * 3.3 + k);
    const y = at(x) + 4 + 130 * v ** 1.3;
    const s = 2.4 + 2.6 * v;
    P.stroke([[x, y + s * 3], [x + 1, y]], rgba('#3c7c7c', 0.6), 1.5, { clip: b });
    P.detail(smooth([[x - s * 0.6, y - s], [x + s * 0.6, y - s], [x + s * 0.8, y + s * 0.5], [x + s * 1.2, y + s * 1.2], [x, y + s], [x - s * 1.2, y + s * 1.2], [x - s * 0.8, y + s * 0.5]], 3), rgba(i % 5 === 0 ? '#c0b0fa' : i % 2 ? '#7c74e6' : '#6860d0', 0.85), { clip: b });
    P.stroke([[x - s * 0.5, y - s * 0.6], [x - s * 0.6, y + s * 0.6]], rgba('#d4ccff', 0.5), 1, { clip: b });
  }
  for (const x of X) { const h = hash(x * 0.9 + k * 3); P.stroke([[x, at(x) + 4], [x + (h - 0.5) * 9, at(x) - 5 - 11 * h]], h > 0.5 ? '#6cb48c' : '#4c948c', 2); }
}, O);
// the taller ones along its top: one bowed stem of bells
const nodder = (k) => piece(`gl:nodder:${k}:near`, [-14, -50, 34, 8], (P) => {
  const c = cr([[0, 8], [1, -18], [7, -35], [17, -36], [23, -28]], false, 6);
  P.stroke(c, '#3c747c', 2.8);
  P.stroke(c, '#5ca48c', 1.4);
  for (const u of [0.5, 0.66, 0.82, 1]) { const [x, y] = c[Math.round(u * (c.length - 1))]; P.detail(smooth([[x - 2.4, y], [x + 2.4, y], [x + 3, y + 6], [x + 5, y + 9.6], [x, y + 8.4], [x - 5, y + 9.6], [x - 3, y + 6]], 3), k ? '#a89cf4' : '#7e76ea'); P.stroke([[x - 1.6, y + 1], [x - 2.2, y + 7]], rgba('#e4deff', 0.7), 1.1); }
}, O);
const seed = () => piece('gl:seed:mid', [-9, -13, 9, 11], (P) => {
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.06 + (0.88 * i) / 8); P.stroke([[0, 0], [Math.cos(a) * 7.4, Math.sin(a) * 9]], rgba('#ffffff', 0.95), 0.9); P.detail(ell(Math.cos(a) * 7.4, Math.sin(a) * 9, 1.1, 1.1), '#ffffff'); }
  P.stroke([[0, 0], [0.4, 8]], '#b49cd4', 1);
  P.detail(ell(0.4, 8.6, 1.1, 2), '#8a6ca8');
}, O);

// ---------- all of it ----------
const PEEP = [[46, 0], [150, 2], [236, 1], [300, 3]];
export function drawFar(ctx, cam, width, height, time, map, L, wind = 0) {
  const night = map.night ?? 0;
  const glad = Boolean(map.live?.sings);
  const rise = L.H - height - cam.y; // how far the camera has climbed
  const put = (pc, x, y, s = 1, sy = s, r = 0) => {
    ctx.save();
    ctx.translate(x, y);
    if (r) ctx.rotate(r);
    if (s !== 1 || sy !== 1) ctx.scale(s, sy);
    both(ctx, pc);
    ctx.restore();
  };
  const dark = (a) => {
    if (night < 0.01) return;
    ctx.fillStyle = `rgba(28,22,86,${a * night})`;
    ctx.fillRect(0, 0, width, height);
  };
  put(sky(Math.ceil(width), glad), 0, 0, 1, height / 360);
  dark(0.72);
  if (night > 0.02) for (let k = 0; k < 34; k++) { const b = 0.4 + 0.6 * Math.abs(Math.sin(time * (0.4 + 0.5 * hash(k)) + k)); dot(ctx, mod(k * 83.7 - cam.x * 0.02, width), 8 + 190 * hash(k * 2.9), 1 + hash(k * 5), 1 + hash(k * 5), rgba('#fff8e0', b * night)); }
  // mist, winding itself up as it goes over
  for (let k = 0; k < 7; k++) {
    const s = 0.7 + 0.7 * hash(k * 3.1);
    const x = mod(k * 190 + phase(map, `hushbell:wisp${k}`, time, (3 + 3 * hash(k)) * (1 + 6 * wind)) - cam.x * (0.02 + 0.04 * s), width + 420) - 200;
    const y = 26 + 168 * hash(k * 1.7 + 4) + rise * 0.04 + 5 * Math.sin(time * 0.2 + k);
    ctx.save();
    ctx.globalAlpha *= (0.5 + 0.35 * Math.sin(time * 0.13 + k * 2)) * (1 - 0.6 * night);
    put(wisp(k % 3), x, y, k % 2 ? -s : s, s, 0.05 * Math.sin(time * 0.17 + k));
    ctx.restore();
  }
  // ---- the pale hills, the trees two by two ----
  {
    const go = cam.x * F[1];
    const y = 236 + rise * F[1];
    for (let k = Math.floor((go - 90) / FW); k * FW - go < width + 90; k++) {
      const x = k * FW - go;
      const q = mod(k, 3);
      for (const [i, [tx, d]] of [[70, 1], [138, -1], [268, 1], [332, -1]].entries()) {
        const n = mod(k * 2 + i + (i > 1 ? 1 : 0), 3);
        const lean = 0.05 + 0.05 * Math.sin(time * 0.34 + Math.floor(i / 2) * 2.1 + k * 1.3);
        put(fartree(n), x + tx, y + 8 + hillTop(q, tx), d * (0.86 + 0.16 * hash(k * 4 + i)), 0.86 + 0.16 * hash(k * 4 + i), d * lean);
      }
      put(farhill(q), x, y);
    }
    dark(0.34);
  }
  // light, lying in the hollow between
  glow(ctx, width * 0.5, 268 + rise * 0.08, width * 0.6, glad ? '#ffe8c0' : '#fff4e4', 0.6 * (1 - 0.7 * night), 54);
  // ---- the next hill, and who lives on it ----
  {
    const go = cam.x * F[2];
    const y = 284 + rise * F[2];
    // (they look out when you've been still a moment; they duck as soon as you move)
    const shy = map.live?.shy ?? 0;
    for (let k = Math.floor((go - 90) / MW); k * MW - go < width + 90; k++) {
      const x = k * MW - go;
      const q = mod(k * 2 + 1, 3);
      PEEP.forEach(([px, kind], i) => {
        const key = `peep${k}:${i}`;
        const out = toward(map, key, glad ? 1 : shy > 0.5 + 0.9 * hash(k * 7 + i) ? 1 : 0, time, glad ? 0.8 : shy > 0.4 ? 0.7 : 3.4);
        const e = out * out * (3 - 2 * out);
        const s = 0.82 + 0.26 * hash(k * 3 + i);
        put(peeper(mod(kind + k, 4)), x + px, y + 12 + midTop(q, px) + (1 - e) * 104 * s, (i + k) % 2 ? -s : s, s, 0.05 * Math.sin(time * 0.7 + k + i * 2) + (glad ? 0.06 * Math.sin(time * 2.1 + i) : 0) + 0.12 * wind);
      });
      put(midhill(q), x, y);
    }
    dark(0.28);
  }
  // seeds going over, each under its own parasol
  for (let k = 0; k < 12; k++) {
    const x = mod(k * 79 + phase(map, `hushbell:seed${k}`, time, (7 + 7 * hash(k)) * (1 + 7 * wind)) - cam.x * 0.2, width + 40) - 20;
    const y = mod(300 * hash(k * 2.3) - time * (2 + 2 * hash(k * 5)) + 12 * Math.sin(time * 0.5 + k) + rise * 0.16, height + 30) - 15;
    put(seed(), x, y, 0.8 + 0.5 * hash(k * 7), undefined, 0.2 * Math.sin(time * 0.8 + k) + 0.3 * wind);
  }
  // ---- the bank ----
  {
    const go = cam.x * F[3];
    const y = 296 + rise * F[3];
    if (y - 60 < height) {
      for (let k = Math.floor((go - 40) / BW); k * BW - go < width + 40; k++) {
        const x = k * BW - go;
        const q = mod(k, 3);
        for (let i = 0; i < 11; i++) {
          const bx = 14 + i * 27 + 10 * hash(k * 3 + i);
          // a ripple of nodding goes along: somebody has said something
          const r = Math.sin(time * 0.9 - (x + bx + go) * 0.011);
          const s = 0.8 + 0.4 * hash(k + i * 2);
          put(nodder(i % 2), x + bx, y + 4 + bankTop(q, bx), (i % 3 ? 1 : -1) * s, s, (i % 3 ? 1 : -1) * (0.05 + 0.2 * Math.max(0, r) ** 3) + 0.22 * wind);
        }
        put(bank(q), x, y);
      }
      dark(0.2);
    }
  }
}
export const farPieces = () => [sky(640, false), sky(640, true), seed(), nodder(0), nodder(1), ...[0, 1, 2].flatMap((k) => [wisp(k), farhill(k), fartree(k), midhill(k), bank(k)]), ...[0, 1, 2, 3].map(peeper)];
void [mixHex, lerp];
