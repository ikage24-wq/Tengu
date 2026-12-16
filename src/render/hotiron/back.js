// Ember Crag's far view (layout.js BACK), far to near: a warm sky with smoke rings going up it, the crags she worked among, the
// shelf where the rest of her kitchen stands with people living in it, and the slag bank behind the street.
import { phase } from '../phase.js';
import { line, dot } from '../livekit.js';
import { TAU, piece, poly, ell, cr, lin, rad, rgba, mixHex, lerp, clamp, HOT, hash, rect, smooth, rounded, both, glow } from './paint.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
const mod = (v, n) => ((v % n) + n) % n;
const O = { out: '#8f7fb4', lw: 1.2 };

const sky = (w) => piece(`hi:sky:${w}:far`, [-4, -4, w + 4, 364], (P) => {
  P.detail(rect(-4, -4, w + 8, 368), lin(0, 0, 0, 360, [[0, '#8fa0e4'], [0.28, '#c0b0e4'], [0.5, '#f4c4d0'], [0.68, '#ffdcb4'], [1, '#ffeac8']]));
}, O);
const sun = () => piece('hi:sun:far', [-130, -130, 130, 130], (P) => {
  P.detail(ell(0, 0, 128, 128), rad(0, 0, 128, [[0, rgba('#fff6d0', 0.95)], [0.24, rgba('#ffe6ac', 0.6)], [1, rgba('#ffd8a0', 0)]]));
  P.detail(ell(0, 0, 30, 30), '#fffbe6');
}, O);

// ---------- her crags ----------
// 0 an anvil of a mountain, 1 stacked blocks, 2 a crag with tongs left leaning on it, 3 low saddle
const CW = 380;
const FAR = ['#b6a4d8', '#a491cc', '#917cbc'];
export const crag = (k) => piece(`hi:crag:${k}:far`, [-40, -190, CW + 40, 330], (P) => {
  const fill = lin(0, -170, 0, 60, [[0, FAR[2]], [0.5, FAR[1]], [1, mixHex(FAR[0], '#ffd8c4', 0.5)]]);
  const top = [
    [[-40, 10], [10, -30], [46, -40], [52, -96], [20, -116], [-6, -140], [60, -150], [250, -150], [300, -126], [250, -100], [244, -50], [300, -34], [360, 4], [420, 14]],
    [[-40, 14], [20, -20], [30, -74], [84, -80], [90, -128], [166, -134], [172, -70], [226, -66], [236, -104], [300, -100], [312, -24], [372, 0], [420, 10]],
    [[-40, 14], [40, -10], [70, -60], [120, -70], [132, -118], [214, -124], [230, -60], [284, -44], [340, -6], [420, 14]],
    [[-40, 10], [50, -20], [104, -50], [180, -56], [260, -30], [330, -36], [420, 10]],
  ][k];
  if (k === 2) for (const l of [[[150, -60], [196, -150], [236, -186]], [[250, -50], [206, -140], [186, -188]]]) P.stroke(cr(l, false, 8), FAR[2], 9);
  const b = P.add(poly([...rounded(top, 14), [420, 330], [-40, 330]]), fill, true, { lw: 1.4, lc: '#8672b4' });
  for (let i = 0; i < 9; i++) { const [x, y] = [20 + 340 * hash(k * 9 + i), -20 - 90 * hash(k * 5 + i * 2)]; P.stroke([[x, y], [x + 8, y + 26], [x + 2, y + 60]], rgba('#7c68ac', 0.35), 3, { clip: b }); }
  P.stroke(rounded(top, 14).map(([x, y]) => [x + 1, y + 4]), rgba('#ffe4dc', 0.55), 4, { clip: b });
}, O);
// where the fire shows in each: [x, y, size]
const VENTS = [[[150, -62, 16], [96, -30, 9]], [[130, -96, 12], [268, -70, 9]], [[174, -86, 13]], [[140, -30, 10]]];

// ---------- her shelf ----------
// 0 kettle, 1 pans on hooks, 2 flat iron, 3 pot with a lid, 4 the trip hammer's mill, 5 a jug and a grater
const SW = 250;
const S = { hi: '#f8dce0', a: ['#d8909c', '#b86c88', '#965278'], b: ['#8f9ad0', '#6f78b8', '#545a9c'], c: ['#f0bc88', '#d0906c', '#a86a64'], d: ['#8cc0c4', '#6498ac', '#4c7494'], lc: '#584480', rock: ['#b494c4', '#9474b0', '#7c5e9e'] };
export const WIN = [[[-22, -56], [4, -60], [26, -52]], [[-62, -34], [60, -30]], [[-34, -30], [-6, -32], [22, -34]], [[-30, -44], [0, -46], [30, -42], [-16, -22], [16, -22]], [[-36, -50], [-12, -50]], [[-38, -62], [-38, -36], [32, -66], [44, -48], [32, -30]]];
export const ware = (k) => piece(`hi:ware:${k}:mid`, [-SW / 2 - 30, -190, SW / 2 + 30, 340], (P) => {
  // the ledge it stands on, steps down it
  const e = [[-SW / 2 - 26, 2], [-SW / 2, -2], [-60, 1], [0, -2], [64, 1], [SW / 2, -2], [SW / 2 + 26, 2]];
  const r = P.add(poly([...e, [SW / 2 + 26, 340], [-SW / 2 - 26, 340]]), lin(0, 0, 0, 240, [[0, S.rock[0]], [0.35, S.rock[1]], [1, S.rock[2]]]), false);
  for (let i = 0; i < 16; i++) { const [x, y] = [-130 + 260 * hash(k * 11 + i), 24 + 200 * hash(k * 7 + i * 3)]; P.detail(poly(rounded([[x - 26, y], [x + 24, y - 4], [x + 28, y + 24], [x - 22, y + 26]], 8)), rgba(i % 2 ? S.hi : S.rock[2], 0.17), { clip: r }); }
  P.stroke(e.map(([x, y]) => [x, y + 2]), rgba(S.hi, 0.9), 5, { clip: r });
  const shade = (C, x0, x1) => lin(x0, 0, x1, 0, [[0, C[0]], [0.3, mixHex(C[0], S.hi, 0.35)], [0.6, C[1]], [1, C[2]]]);
  const add = (pts, C, x0 = -50, x1 = 50, q = 8) => P.add(poly(rounded(pts, q)), shade(C, x0, x1), true, { lw: 2, lc: S.lc });
  const tube = (l, C, w) => { P.stroke(cr(l, false, 8), S.lc, w + 4); P.stroke(cr(l, false, 8), C[1], w); P.stroke(cr(l, false, 8).map(([x, y]) => [x - 1, y - w * 0.22]), C[0], w * 0.3); };
  if (k === 0) { tube([[-34, -86], [-30, -126], [30, -126], [34, -86]], S.b, 8); tube([[44, -34], [70, -46], [78, -80], [94, -88]], S.a, 13); add([[-54, 4], [-60, -40], [-40, -84], [40, -84], [60, -40], [54, 4]], S.a, -60, 60, 18);  }
  if (k === 1) { P.stroke([[-96, 0], [-96, -118], [96, -118], [96, 0]], S.lc, 10); P.stroke([[-96, 0], [-96, -118], [96, -118], [96, 0]], S.c[1], 6);  }
  if (k === 2) { tube([[-40, -52], [-34, -88], [34, -88], [40, -52]], S.c, 11); add([[-62, 4], [-62, -14], [-50, -50], [44, -50], [88, -12], [88, 4]], S.b, -62, 88, 9); P.stroke([[-62, -8], [88, -8]], rgba(S.hi, 0.7), 3); }
  if (k === 3) { for (const s of [-1, 1]) tube([[s * 52, -48], [s * 70, -46], [s * 70, -30], [s * 52, -28]], S.c, 7); add([[-54, 4], [-56, -62], [56, -62], [54, 4]], S.c, -56, 56, 12); add([[-60, -60], [-46, -78], [46, -78], [60, -60]], S.a, -60, 60, 8); add([[-8, -78], [8, -78], [8, -90], [-8, -90]], S.b, -8, 8, 5); }
  if (k === 4) { add([[-60, 4], [-60, -72], [4, -72], [4, 4]], S.d, -60, 4, 5); add([[-72, -68], [-28, -104], [16, -68]], S.a, -72, 16, 5); add([[46, 4], [46, -12], [92, -12], [92, 4]], S.b, 46, 92, 4); P.stroke([[20, 2], [20, -50]], S.lc, 11); P.stroke([[20, 2], [20, -50]], S.c[1], 7); }
  if (k === 5) { tube([[-14, -82], [10, -76], [10, -40], [-14, -32]], S.d, 8); add([[-60, 4], [-64, -40], [-50, -76], [-56, -100], [-10, -100], [-18, -76], [-8, -40], [-12, 4]], S.d, -64, -8, 10); add([[18, 4], [26, -88], [62, -88], [72, 4]], S.b, 18, 72, 5); tube([[32, -88], [34, -108], [54, -108], [56, -88]], S.c, 5); for (let y = -76; y < -8; y += 10) for (const x of [38, 50]) P.detail(ell(x, y, 2.4, 1.8), rgba(S.b[2], 0.8)); }
  if (k !== 1) for (const [x, y] of WIN[k]) { P.add(poly(rounded([[x - 4.6, y + 6], [x - 4.6, y - 6], [x + 4.6, y - 6], [x + 4.6, y + 6]], 2)), '#ffeab0', true, { lw: 1.6, lc: S.lc }); P.stroke([[x, y - 6], [x, y + 6]], S.lc, 1); }
  // a way up from the ledge below, and a line of washing to next door
  P.stroke([[-100, 0], [-94, 60]], S.lc, 1.4); P.stroke([[-90, 0], [-84, 60]], S.lc, 1.4); for (let y = 6; y < 60; y += 8) P.stroke([[-99 + y * 0.1, y], [-89 + y * 0.1, y]], S.lc, 1.2);
}, O);
// what moves on them: the pans on their hooks (from the hook at (0, 0)), the kettle's lid (its rim at (0, 0)), a bucket on the line
const PANS = [[-62, 30, 'b'], [2, 22, 'c'], [60, 33, 'a']];
const pan = (i) => piece(`hi:pan:${i}:mid`, [-40, -6, 40, 122], (P) => {
  const [, R, q] = PANS[i];
  const C = S[q];
  P.stroke([[0, 0], [0, 78 - R]], S.lc, 9); P.stroke([[0, 0], [0, 78 - R]], C[1], 5);
  P.add(ell(0, 80, R, R), lin(-R, 0, R, 0, [[0, C[0]], [0.3, mixHex(C[0], S.hi, 0.35)], [0.6, C[1]], [1, C[2]]]), true, { lw: 2, lc: S.lc }); P.detail(ell(0, 80, R * 0.74, R * 0.74), rgba(C[2], 0.45));
  if (i !== 1) { P.add(poly(rounded([[-4.6, 86], [-4.6, 74], [4.6, 74], [4.6, 86]], 2)), '#ffeab0', true, { lw: 1.6, lc: S.lc }); P.stroke([[0, 74], [0, 86]], S.lc, 1); }
}, O);
const kettlelid = () => piece('hi:kettlelid:mid', [-40, -32, 40, 8], (P) => {
  P.add(poly(rounded([[-30, 4], [30, 4], [20, -10], [-20, -10]], 6)), lin(-30, 0, 30, 0, [[0, S.a[0]], [0.3, mixHex(S.a[0], S.hi, 0.35)], [0.6, S.a[1]], [1, S.a[2]]]), true, { lw: 2, lc: S.lc });
  P.add(poly(rounded([[-7, -8], [7, -8], [7, -20], [-7, -20]], 5)), S.c[1], true, { lw: 2, lc: S.lc });
}, O);
const bucket = (i) => piece(`hi:bucket:${i}:mid`, [-16, -4, 16, 32], (P) => {
  P.stroke([[0, 0], [0, 7]], S.lc, 2.4); P.stroke([[-8, 14], [0, 6], [8, 14]], S.lc, 2);
  P.add(smooth([[-7, 13], [-3, 10], [3, 9], [7, 13], [4, 16], [-4, 16]], 4), i ? '#ffcf8a' : S.rock[2], true, { lw: 1.4, lc: S.lc });
  P.add(poly(rounded([[-10, 14], [10, 14], [7, 27], [-7, 27]], 3)), lin(-10, 0, 10, 0, [[0, S.b[0]], [1, S.b[2]]]), true, { lw: 1.8, lc: S.lc });
}, O);
const ham = () => piece('hi:triphammer:mid', [-60, -16, 60, 22], (P) => {
  P.stroke([[-46, 0], [40, 0]], S.lc, 11); P.stroke([[-46, 0], [40, 0]], S.c[1], 7);
  P.add(poly(rounded([[32, -10], [54, -10], [54, 18], [32, 18]], 4)), lin(32, 0, 54, 0, [[0, S.b[0]], [1, S.b[2]]]), true, { lw: 2, lc: S.lc });
}, O);

// ---------- the slag bank ----------
const BW = 420;
const M = ['#8a70b0', '#6f5699', '#563f80', '#432f6a'];
export const bank = (k) => piece(`hi:bank:${k}:mid`, [-24, -86, BW + 24, 320], (P) => {
  const t = [[[-24, 0], [0, 0], [50, -16], [110, -34], [180, -22], [250, -6], [330, -18], [390, -3], [420, 0], [444, 0]], [[-24, 0], [0, 0], [60, -8], [120, -24], [220, -50], [300, -36], [370, -10], [420, 0], [444, 0]], [[-24, 0], [0, 0], [56, -24], [130, -14], [210, -8], [300, -30], [374, -16], [420, 0], [444, 0]]][k];
  const top = cr(t, false, 8);
  // what's stuck in it: a nail, a spoon, a hoop
  const st = (l, w, c) => { P.stroke(l, '#33235a', w + 4); P.stroke(l, c, w); P.stroke(l.map(([x, y]) => [x - w * 0.2, y - 1]), rgba('#e4d4f4', 0.5), w * 0.24); };
  if (k === 0) { st([[128, 6], [150, -62]], 9, M[1]); st([[138, -66], [164, -58]], 8, M[1]); }
  if (k === 1) { st([[96, 10], [78, -44]], 6, M[1]); P.add(ell(73, -58, 13, 19, -0.3), M[1], true, { lw: 2, lc: '#33235a' }); P.detail(ell(71, -60, 8, 13, -0.3), rgba(M[3], 0.6)); }
  if (k === 2) st(Array.from({ length: 16 }, (_, i) => [300 + Math.cos(Math.PI + i * 0.21) * 34, -14 + Math.sin(Math.PI + i * 0.21) * 40]), 8, M[1]);
  const b = P.add(poly([...top, [BW + 24, 320], [-24, 320]]), lin(0, -50, 0, 150, [[0, M[0]], [0.4, M[1]], [1, M[2]]]), false);
  for (let i = 0; i < 34; i++) {
    const x = -10 + BW * hash(k * 13 + i);
    const y = 6 + 150 * hash(k * 3 + i * 1.7);
    const s = 9 + 12 * hash(i + k * 2);
    const c = P.detail(smooth(Array.from({ length: 7 }, (_, j) => [x + Math.cos(j * 0.9) * s * (0.8 + 0.4 * hash(i + j)) * 1.2, y + Math.sin(j * 0.9) * s * 0.8]), 4), rgba(i % 3 ? M[0] : M[3], 0.4), { clip: b });
    P.stroke([[x - s, y - s * 0.4], [x, y - s * 0.7], [x + s, y - s * 0.3]], rgba('#e0c8ec', 0.35), 2, { clip: c });
  }
  P.stroke(top.map(([x, y]) => [x, y + 2]), rgba('#f4d4dc', 0.75), 4.4, { clip: b });
}, O);
// the channel the melt runs down, in each bank: from its lip to the street
const RUN = [[[204, 14], [199, 32], [222, 52], [214, 90]], [[298, -10], [287, 14], [306, 46], [292, 96]], [[152, 10], [163, 32], [146, 60], [156, 100]]].map((l) => cr(l, false, 8));

const STARS = Array.from({ length: 44 }, (_, k) => [hash(k * 3.1), hash(k * 5.7), 0.6 + 0.8 * hash(k * 7), k * 1.7]);

export function drawFar(ctx, cam, width, height, time, map, L, wind = 0) {
  const night = map.night ?? 0;
  const rise = L.H - height - cam.y; // how far the camera has climbed
  const W = Math.ceil(width);
  const put = (pc, x, y, s = 1, sy = s) => {
    ctx.save();
    ctx.translate(x, y);
    if (s !== 1 || sy !== 1) ctx.scale(s, sy);
    both(ctx, pc);
    ctx.restore();
  };
  put(sky(W), 0, 0, 1, height / 360);
  const [sx, sy] = [width * 0.68 - cam.x * F[0], 132 + rise * F[0]];
  if (night < 0.98) {
    ctx.save();
    ctx.globalAlpha *= 1 - night;
    put(sun(), sx, sy);
    ctx.restore();
  }
  if (night > 0.01) {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, `rgba(24,20,84,${0.82 * night})`);
    g.addColorStop(0.6, `rgba(70,34,104,${0.66 * night})`);
    g.addColorStop(1, `rgba(150,60,90,${0.4 * night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    for (const [u, v, r, p] of STARS) {
      ctx.fillStyle = `rgba(255,246,226,${night * (0.35 + 0.5 * (0.5 + 0.5 * Math.sin(time * 1.2 + p)))})`;
      ctx.beginPath();
      ctx.arc(u * width, v * height * 0.5, r, 0, TAU);
      ctx.fill();
    }
  }
  // smoke rings off the far town, one after another, widening as they go; a wind leans them all one way
  const lean = phase(map, 'hotiron:rings', time, 14 * wind);
  for (let k = 0; k < 7; k++) {
    const u = mod(time * 0.028 + k / 7, 1);
    const x = mod(k * 151 + 40 - cam.x * F[0] * 2 + lean * (0.5 + 0.5 * hash(k)), width + 120) - 60;
    const y = lerp(190, 26, u) + rise * F[0];
    const a = Math.min(1, u * 6) * (1 - u) ** 0.8 * (1 - 0.5 * night);
    const r = 7 + 22 * u;
    for (const [c, w, o] of [['190,160,206', 5 * (1 - 0.4 * u), 1.4], ['255,246,238', 4 * (1 - 0.4 * u), 0]]) {
      ctx.strokeStyle = `rgba(${c},${a * (o ? 0.5 : 0.95)})`;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.ellipse(x, y + o, r, r * (0.3 + 0.1 * Math.sin(time * 0.6 + k)), -0.06 + 0.2 * wind, 0, TAU);
      ctx.stroke();
    }
  }
  const haze = (a) => {
    if (night < 0.01) return;
    ctx.fillStyle = `rgba(34,22,84,${a * night})`;
    ctx.fillRect(0, 0, width, height);
  };
  // ---- her crags ----
  {
    const go = cam.x * F[1];
    const y = 214 + rise * F[1];
    for (let k = Math.floor((go - 60) / CW); k * CW - go < width + 60; k++) {
      const q = mod(k * 3 + 1, 4);
      const x = k * CW - go;
      put(crag(q), x, y);
      VENTS[q].forEach(([vx, vy, r], i) => {
        const b = 0.6 + 0.4 * Math.sin(time * 0.9 + k * 2 + i * 1.7);
        glow(ctx, x + vx, y + vy, r * 2.4, '#ff9a5c', (0.4 + 0.35 * night) * b);
        // (a hearth's mouth, small and round-topped)
        const s = r * 0.42;
        ctx.beginPath();
        ctx.moveTo(x + vx - s, y + vy + s);
        ctx.lineTo(x + vx - s, y + vy);
        ctx.arc(x + vx, y + vy, s, Math.PI, TAU);
        ctx.lineTo(x + vx + s, y + vy + s);
        ctx.closePath();
        ctx.fillStyle = mixHex('#ff9a5c', '#fff0b0', b);
        ctx.fill();
        ctx.strokeStyle = '#7a62a8';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // its smoke, straight up as a post; bent over once there's wind
        for (let j = 0; j < 15; j++) {
          const u = mod(time * 0.05 + j / 15 + i * 0.4 + hash(k) * 0.5, 1);
          const yy = y + vy - 46 - u * 110;
          dot(ctx, x + vx + Math.sin(u * 7 + k - time * 0.5) * (2 + 7 * u) + wind * u * u * 90, yy, 4 + 9 * u, 4 + 8 * u, rgba(night > 0.5 ? '#b49cd4' : '#fff0f0', 0.5 * Math.min(1, u * 8) * (1 - u)));
        }
      });
    }
    haze(0.4);
  }
  // ---- her shelf ----
  {
    const go = cam.x * F[2];
    const y = 238 + rise * F[2];
    // the bucket line: ore up from the pits, all day and all night, from post to post behind the houses
    const top = (k) => y - 148 + (mod(k, 2) ? 10 : -6);
    const hang = (gx) => { const k = Math.floor(gx / SW); const u = gx / SW - k; return lerp(top(k), top(k + 1), u) + 13 * 4 * u * (1 - u); };
    for (let k = Math.floor(go / SW) - 1; k * SW - go < width + SW; k++) {
      const x = k * SW - go;
      line(ctx, [[x, top(k) - 8], [x, y + 20]], S.lc, 5.6);
      line(ctx, [[x, top(k) - 7], [x, y + 20]], S.c[1], 2.8);
      line(ctx, [[x - 11, top(k)], [x + 11, top(k)]], S.lc, 5);
      line(ctx, [[x - 10, top(k)], [x + 10, top(k)]], S.c[0], 2.2);
      line(ctx, Array.from({ length: 13 }, (_, i) => [x + (SW * i) / 12, hang(k * SW + (SW * i) / 12)]), S.lc, 1.5);
    }
    const run = phase(map, 'hotiron:buckets', time, 15 + 16 * wind);
    for (let j = Math.floor((go - 40 - run) / 84); j * 84 + run - go < width + 40; j++) {
      const gx = j * 84 + run;
      ctx.save();
      ctx.translate(gx - go, hang(gx));
      ctx.rotate(0.1 * Math.sin(time * 1.5 + j * 1.9) + 0.22 * wind);
      both(ctx, bucket(mod(j, 3) ? 0 : 1));
      ctx.restore();
    }
    for (let k = Math.floor((go - 180) / SW); k * SW - go < width + 180; k++) {
      const q = mod(k * 5 + 2, 6);
      const x = k * SW - go + SW / 2;
      const yy = y + (mod(k, 3) - 1) * 12;
      if (q === 4) {
        // the trip hammer: up it goes, slowly; down it comes
        const u = mod(time * 0.55 + hash(k), 1);
        const a = u < 0.76 ? -0.5 * (u / 0.76) ** 1.4 : u < 0.84 ? -0.5 * (1 - ((u - 0.76) / 0.08) ** 2) : 0.03 * Math.sin((u - 0.84) * 60) * Math.exp(-(u - 0.84) * 24);
        put(ware(q), x, yy);
        ctx.save();
        ctx.translate(x + 26, yy - 34);
        ctx.rotate(a);
        both(ctx, ham());
        ctx.restore();
        const h = u - 0.84;
        if (h > 0 && h < 0.13) {
          glow(ctx, x + 69, yy - 14, 26, '#ffc070', 0.8 * (1 - h / 0.13));
          for (let j = 0; j < 9; j++) { const t = h / 0.13; const w = -Math.PI * (0.08 + 0.84 * (j / 8)); dot(ctx, x + 69 + Math.cos(w) * 30 * t, yy - 14 + Math.sin(w) * 24 * t + 20 * t * t, 1.5, 1.5, rgba('#fff0b0', 1 - t)); }
        }
      } else put(ware(q), x, yy);
      if (q === 1) PANS.forEach(([dx], i) => { ctx.save(); ctx.translate(x + dx, yy - 116); ctx.rotate(0.075 * Math.sin((i === 1 ? time * 1.4 : time * 1.15) + i * 1.3 + k) + 0.1 * wind); both(ctx, pan(i)); ctx.restore(); });
      if (q === 0) { const boil = Math.max(0, Math.sin(time * 0.8 + k)) ** 2; ctx.save(); ctx.translate(x, yy - 84 - 4 * boil * Math.abs(Math.sin(time * 10))); ctx.rotate(0.07 * boil * Math.sin(time * 13)); both(ctx, kettlelid()); ctx.restore(); }
      // steam out of the kettle, smoke off the rest
      const [px, py] = [[94, -94], [0, -126], [30, -98], [0, -96], [-30, -108], [44, -114]][q];
      for (let j = 0; j < 6; j++) {
        const u = mod((q ? time * 0.09 : time * 0.2) + j / 6 + hash(k * 3), 1);
        dot(ctx, x + px + (q ? 0 : 10 * u) + Math.sin(u * 7 + j) * 2 + wind * 60 * u * u, yy + py - 56 * u, 2.6 + 6 * u, 2.4 + 5 * u, rgba('#fff4f2', 0.6 * Math.min(1, u * 8) * (1 - u) * (1 - 0.5 * night)));
      }
    }
    // the air between her kitchen and the street
    if (night < 0.98) {
      const g = ctx.createLinearGradient(0, y - 150, 0, y + 60);
      g.addColorStop(0, `rgba(216,192,236,${0.26 * (1 - night)})`);
      g.addColorStop(1, `rgba(255,222,206,${0.46 * (1 - night)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }
    haze(0.3);
    if (night > 0.02) for (let k = Math.floor((go - 180) / SW); k * SW - go < width + 180; k++) {
      const q = mod(k * 5 + 2, 6);
      WIN[q].forEach(([wx, wy], i) => {
        const on = Math.sin(time * 0.13 + k * 2.1 + i * 1.3) > -0.75;
        if (!on) return;
        const [x, yy] = [k * SW - go + SW / 2 + wx, y + (mod(k, 3) - 1) * 12 + wy];
        glow(ctx, x, yy, 15, '#ffd080', 0.6 * night);
        ctx.fillStyle = rgba('#fff0b4', night);
        ctx.fillRect(x - 3.4, yy - 4.8, 6.8, 9.6);
      });
    }
  }
  // ---- the slag bank ----
  {
    const go = cam.x * F[3];
    const y = 270 + rise * F[3];
    if (y - 90 > height) return;
    for (let k = Math.floor((go - 30) / BW); k * BW - go < width + 30; k++) put(bank(mod(k, 3)), k * BW - go, y);
    haze(0.22);
    for (let k = Math.floor((go - 30) / BW); k * BW - go < width + 30; k++) {
      const l = RUN[mod(k, 3)].map(([a, b]) => [k * BW - go + a, y + b]);
      for (let i = 0; i < l.length; i += 8) glow(ctx, l[i][0], l[i][1], 28, '#ff8a4c', 0.3 + 0.2 * night);
      line(ctx, l, '#3a2060', 9);
      line(ctx, l, HOT[4], 6);
      line(ctx, l, HOT[2], 3.4);
      // brighter lumps going down it
      for (let j = 0; j < 5; j++) {
        const q = mod(time * 0.14 + j / 5 + hash(k), 1) * (l.length - 1);
        const i = Math.min(l.length - 2, Math.floor(q));
        dot(ctx, lerp(l[i][0], l[i + 1][0], q - i), lerp(l[i][1], l[i + 1][1], q - i), 2.6, 3.4, HOT[0]);
      }
      // the hole in the slag it comes out of
      const [px, py] = l[0];
      for (const [c, rx, ry] of [['#2c1a50', 12, 10], [HOT[5], 8, 6.6], [HOT[3], 5.6, 4.8]]) dot(ctx, px, py - 2 + (10 - ry) * 0.5, rx, ry, c);
      dot(ctx, px + Math.sin(time * 0.9 + k), py + 1, 3, 2.4, HOT[1]);
    }
    // embers off it, going straight up
    for (let k = 0; k < 14; k++) {
      const u = mod(time * (0.05 + 0.04 * hash(k)) + hash(k * 3), 1);
      const x = mod(k * 83 - go + 10 * Math.sin(u * 6 + k) + wind * 120 * u, width + 40) - 20;
      dot(ctx, x, y + 20 - 190 * u, 1.5, 1.5, rgba(k % 2 ? '#ffb060' : '#fff0b0', 0.9 * Math.sin(Math.PI * clamp(u, 0, 1))));
    }
  }
}
// what's painted before it's needed
export const farPieces = () => [...[0, 1, 2, 3].map(crag), ...[0, 1, 2, 3, 4, 5].map(ware), ...[0, 1, 2].map(bank), sun(), ham(), kettlelid(), ...[0, 1, 2].map(pan), bucket(0), bucket(1)];
