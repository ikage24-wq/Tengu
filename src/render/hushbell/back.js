// The Whispering Glade's far view (layout.js BACK), far to near: a lilac morning with long breaths of mist winding up at
// their ends, pale hills where trees stand in pairs with their heads together, giant flowers on the next hill that look out
// at you and duck when you move, and the bluebell bank behind the path. All of it soft, pale and cool, so the path stands
// out; no flower in it shows you the inside of its mouth. Every piece has a night side (`n`); each hill joins its own start.
import { poly, ell, cr, ribbon, lin, rad, rgba, mixHex, clamp, piece as anyPiece } from '../bossart/kit.js';
import { crown, wood } from '../farkit.js';
import { phase } from '../phase.js';
import { dot, toward } from '../livekit.js';
import { TAU, hash, rect, smooth, both, glow, curl } from './paint.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
const FAR = { lw: 0.01 };
const piece = (key, box, build) => anyPiece(key, box, build, FAR);
const mod = (v, n) => ((v % n) + n) % n;
// a line that comes round to where it began: `waves` [height, how many in `w`, where it starts]
const roll = (w, waves) => (x) => waves.reduce((s, [a, k, p]) => s + a * Math.sin((x / w) * TAU * k + p), 0);
const runOf = (w, f, step = 12) => Array.from({ length: Math.round((w + 48) / step) + 1 }, (_, i) => [-24 + i * step, f(-24 + i * step)]);
// the night laid over a finished piece
const nightfall = (P, [x0, y0, x1, y1], a, b, ka, kb = ka) => P.detail(rect(x0, y0, x1 - x0, y1 - y0), lin(0, y0, 0, y1, [[0, rgba(a, ka)], [1, rgba(b, kb)]]), { comp: 'source-atop' });

const sky = (w, glad) => piece(`gl:sky:${w}:${glad ? 1 : 0}:far`, [0, 0, w, 360], (P) => {
  P.detail(rect(0, 0, w, 360), lin(0, 0, 0, 360, glad ? [[0, '#ffe6cc'], [0.36, '#fff1dc'], [0.7, '#f8e2ee'], [1, '#dcd2f6']] : [[0, '#d6d4f8'], [0.34, '#e8dff8'], [0.66, '#fbeee6'], [1, '#e6dcf6']]));
  P.detail(rect(0, 0, w, 360), rad(w * 0.56, 236, 300, [[0, rgba('#fffbe8', 0.95)], [0.4, rgba('#fff8e4', 0.5)], [0.75, rgba('#fff6e4', 0.12)], [1, rgba('#fff6e4', 0)]]));
});
// a long breath of mist that has wound its end up
const wisp = (k) => piece(`gl:wisp:${k}:far`, [-220, -90, 110, 70], (P) => {
  const r = [30, 23, 36][k];
  const c = [...cr([[-200, 24 - k * 5], [-130, 10], [-56, 24 - k * 6], [0, 18]], false, 10), ...curl(0, 18, r, -0.06, -1, 0.6, 34).slice(1)];
  P.detail(poly(ribbon(c, (u) => 1 + 20 * Math.sin(Math.PI * clamp(u, 0, 1)) ** 1.4, { n: 1 })), lin(0, -50, 0, 40, [[0, rgba('#ffffff', 0.95)], [1, rgba('#f2e8fc', 0.7)]]), { blur: 2.6 });
});

// A hill of them all the way along: its light on top, drifts of blue lying on it, each a little paler than the one in front.
function hill(P, w, f, y1, C, seed, drifts = 3) {
  const line = runOf(w, f);
  const g = P.detail(poly([...line, [w + 24, y1], [-24, y1]]), lin(0, -20, 0, y1, [[0, C[0]], [0.4, C[1]], [1, C[2]]]));
  P.stroke(line.map(([x, y]) => [x, y + 2.6]), rgba('#fffaff', 0.6), 6, { clip: g, blur: 2.4 });
  for (let k = 0; k < drifts; k++) {
    const q = roll(w, [[7, 2 + k, seed + k * 2.2], [4, 5, seed + k]]);
    const l = runOf(w, (x) => 22 + k * 28 + q(x));
    const b = P.detail(poly([...l, [w + 24, y1], [-24, y1]]), rgba(C[2], 0.3), { clip: g });
    P.stroke(l.map(([x, y]) => [x, y + 3]), rgba(C[0], 0.55), 8, { clip: b, blur: 3 });
  }
  return g;
}

// ---------- the pale hills, the trees two by two ----------
const FW = 2 * 420;
const FLAND = roll(FW, [[10, 2, 1], [4, 5, 0.4]]);
const farhill = (n) => piece(`gl:farhill:${n}:far`, [0, -60, FW, 170], (P) => {
  // (a wood going round behind them, hardly there)
  const edge = roll(FW, [[7, 1, 2], [5, 3, 0.6]]);
  wood(P, runOf(FW, (x) => -16 + edge(x), 24), 9, '#efe6f6', '#d9d2f6', 3, { light: '#fff8ee', shade: '#b0a6dc' });
  P.detail(rect(-2, -10, FW + 4, 60), lin(0, -10, 0, 8, [[0, rgba('#dcd5f7', 0)], [1, '#dcd5f7']]));
  hill(P, FW, FLAND, 170, ['#e2dcfa', '#cdc8f6', '#bcb8f0'], 1);
  if (n) nightfall(P, [-2, -60, FW + 2, 170], '#40448e', '#4a529c', 0.68, 0.66);
});
const PAIRS = [[96, 1, 0, 1], [168, -1, 1, 0.86], [356, 1, 2, 0.8], [418, -1, 0, 0.94], [640, 1, 1, 1], [716, -1, 2, 0.9]];
const HEADS = [['#fff8ea', '#fbe2d2', '#e8c6d4'], ['#f7fbea', '#dcecda', '#bed6dc'], ['#fef6ff', '#efdaf4', '#d4bfe8']];
const fartree = (k, n) => piece(`gl:fartree:${k}:${n}:far`, [-80, -190, 84, 10], (P) => {
  const h = 96 + 12 * k;
  const c = cr([[0, 8], [3, -h * 0.4], [-2, -h * 0.75], [8, -h * 1.1]], false, 8);
  for (const [y, d, l] of [[0.56, -1, 26], [0.64, 1, 28]]) P.detail(poly(ribbon([[1, -h * y], [d * l * 0.6, -h * y - 12], [d * l, -h * y - 30]], (u) => 5 * (1 - 0.6 * u), { n: 7 })), '#e2daf4');
  P.detail(poly(ribbon(c, (u) => 11 - 5 * u, { n: 1 })), lin(-6, 0, 7, 0, [[0, '#fbf7ff'], [1, '#d6ccf0']]));
  crown(P, 6, -h - 28, 46, 32, 40, 13, HEADS[k], k * 3 + 1, { shade: '#a898d4', gloss: 0.4 });
  crown(P, -18, -h + 2, 30, 13, 16, 10, HEADS[k], k * 3 + 2, { shade: '#a898d4', gloss: 0.4 });
  if (n) nightfall(P, [-80, -190, 84, 10], '#4a4c98', '#4c54a2', 0.68, 0.68);
});

// ---------- the giant flowers that peep ----------
const LEAFY = ['#d4ead2', '#aed2c8', '#92b8c4'];
const peeper = (k, n) => piece(`gl:peeper:${k}:${n}:mid`, [-70, -196, 78, 12], (P) => {
  const st = (pts, w) => { const c = cr(pts, false, 8); const b = P.detail(poly(ribbon(c, (u) => w * (1 - 0.4 * u), { n: 1 })), LEAFY[1]); P.stroke(c.map(([x, y]) => [x - w * 0.22, y]), rgba(LEAFY[0], 0.9), w * 0.34, { clip: b, blur: 1 }); P.stroke(c.map(([x, y]) => [x + w * 0.34, y]), rgba(LEAFY[2], 0.7), w * 0.4, { clip: b, blur: 1.2 }); return c; };
  const lf = (x, y, l, w, a, t) => { const m = Array.from({ length: 8 }, (_, i) => { const u = i / 7; const q = a + t * u; return [x + Math.cos(q) * l * u, y + Math.sin(q) * l * u]; }); const b = P.detail(poly(ribbon(m, (u) => w * Math.sin(Math.PI * (0.08 + 0.92 * u)) + 0.5, { n: 2 })), lin(0, y - l, 0, y, [[0, LEAFY[0]], [1, LEAFY[2]]])); P.stroke(m, rgba('#f2fbe8', 0.5), 2.4, { clip: b, blur: 1 }); };
  for (const [a, b] of [[-2.5, 0.7], [-0.6, -0.7], [-2, -0.3]]) lf(0, 8, 58, 18, a, b);
  // one petal: light along its edge, deeper at its foot
  const pet = (pts, C) => { const ys = pts.map((p) => p[1]); const b = P.detail(smooth(pts, 6), lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, C[0]], [0.5, C[1]], [1, C[2]]])); P.stroke(cr([...pts, pts[0]], false, 6), rgba('#ffffff', 0.55), 4, { clip: b, blur: 1.6 }); return b; };
  if (k === 0) { // a fiddlehead, not up yet
    const c = [...cr([[0, 8], [-5, -60], [-2, -124]], false, 10), ...curl(-2, -124, 27, -1.5, 1, 1.35, 60).slice(1)];
    const b = P.detail(poly(ribbon(c, (u) => 15 - 10 * u, { n: 1 })), lin(0, -180, 0, 0, [[0, '#dcefcc'], [1, LEAFY[1]]]));
    P.stroke(c.map(([x, y]) => [x - 2, y - 2]), rgba('#fbfff0', 0.7), 3, { clip: b, blur: 1 });
  } else if (k === 1) { // a great bell on a hook
    st([[0, 8], [4, -70], [0, -140], [20, -172], [42, -156], [44, -136]], 10);
    const b = pet([[38, -140], [50, -140], [62, -120], [63, -96], [75, -74], [60, -78], [45, -69], [30, -78], [13, -73], [25, -96], [26, -120]], ['#b8b2f4', '#cbc6fb', '#e4e0ff']);
    for (const u of [36, 52]) P.stroke(cr([[u, -138], [u + (u - 44) * 0.5, -108], [u + (u - 44) * 0.9, -78]], false, 6), rgba('#ffffff', 0.5), 4, { clip: b, blur: 1.4 });
  } else if (k === 2) { // a cup of petals, shut for the morning
    st([[0, 8], [-6, -60], [5, -108], [2, -126]], 10);
    const C = ['#fff0ea', '#fad8dc', '#e6b8d0'];
    pet([[0, -120], [-30, -134], [-38, -160], [-26, -186], [-8, -166], [4, -140]], C);
    pet([[4, -120], [34, -134], [42, -160], [30, -186], [12, -166], [0, -140]], C.map((c) => mixHex(c, '#d8b4e0', 0.2)));
    pet([[2, -118], [-20, -130], [-21, -156], [2, -184], [25, -156], [24, -130]], C);
  } else for (const [d, h, C] of [[-1, 104, ['#fff3d8', '#fbe0b8', '#ecc4b0']], [1, 122, ['#faeaff', '#ebd2f6', '#cfb2e4']]]) { // two small ones with their heads together
    const c = st([[d * 4, 8], [d * 20, -h * 0.5], [d * 18, -h * 0.9], [d * 8, -h]], 8);
    const [x, y] = c.at(-1);
    pet([[x + d * 4, y + 5], [x + d * 12, y - 12], [x - d * 4, y - 30], [x - d * 16, y - 15], [x - d * 11, y + 1]], C);
  }
  if (n) nightfall(P, [-70, -196, 78, 12], '#4450a0', '#3c5498', 0.6, 0.62);
});
const MW = 2 * 340;
const MLAND = roll(MW, [[10, 2, 0.4], [5, 3, 2], [2, 7, 1]]);
const midhill = (n) => piece(`gl:midhill:${n}:mid`, [0, -40, MW, 210], (P) => {
  // (grass along its crest, so nobody stands on it as if it were a wall)
  for (let x = -20; x < MW + 20; x += 5) { const h = hash(mod(x, MW) * 0.7); P.stroke([[x, MLAND(x) + 4], [x + (h - 0.5) * 6, MLAND(x) - 2 - 7 * h]], h > 0.5 ? '#bcdcd4' : '#c8e4d4', 1.8); }
  hill(P, MW, MLAND, 210, ['#c8c6f8', '#aeaaf0', '#9a96e4'], 2);
  if (n) nightfall(P, [-2, -40, MW + 2, 210], '#2e3680', '#323c88', 0.74, 0.74);
});

// ---------- the bank behind the path ----------
const BW = 2 * 390;
const BANK = roll(BW, [[12, 2, 0.4], [6, 3, 2.1], [3, 7, 1]]);
const bank = (n) => piece(`gl:bank:${n}:near`, [0, -50, BW, 300], (P) => {
  for (let x = -20; x < BW + 20; x += 5) { const h = hash(mod(x, BW) * 0.9 + 3); P.stroke([[x, BANK(x) + 5], [x + (h - 0.5) * 9, BANK(x) - 4 - 11 * h]], h > 0.5 ? '#a8d4b0' : '#8cc0b0', 2); }
  hill(P, BW, BANK, 300, ['#b4cfe4', '#98a8e0', '#8488d0'], 3);
  // bluebells in it, out of focus
  for (let i = 0; i < 26; i++) { const x = 20 + ((BW - 40) * i) / 25 + 8 * hash(i); P.detail(ell(x, BANK(x) + 20 + 70 * hash(i * 3.3), 16, 7), rgba(i % 3 ? '#b4aef8' : '#d4c4fa', 0.5), { blur: 4 }); }
  if (n) nightfall(P, [-2, -50, BW + 2, 300], '#263078', '#28307c', 0.78, 0.78);
});
// the taller ones along its top: one bowed stem of bells
const nodder = (k, n) => piece(`gl:nodder:${k}:${n}:near`, [-14, -54, 38, 8], (P) => {
  const c = cr([[0, 8], [1, -20], [8, -40], [19, -42], [26, -32]], false, 6);
  P.stroke(c, '#8cbcae', 2.6);
  P.stroke(c.map(([x, y]) => [x - 0.5, y - 0.4]), '#b8dcc0', 1);
  const C = k ? ['#e6dcff', '#bcaef4'] : ['#d2d0ff', '#9c98ee'];
  for (const [u, s] of [[0.56, 0.86], [0.78, 1], [1, 0.9]]) { const [x, y] = c[Math.round(u * (c.length - 1))]; const b = P.detail(smooth([[x - 2.6 * s, y], [x + 2.6 * s, y], [x + 4 * s, y + 7 * s], [x + 6.4 * s, y + 12 * s], [x, y + 11 * s], [x - 6.4 * s, y + 12 * s], [x - 4 * s, y + 7 * s]], 4), lin(0, y, 0, y + 12 * s, [[0, C[1]], [1, C[0]]])); P.stroke([[x - 2.4 * s, y + 2], [x - 3.6 * s, y + 9 * s]], rgba('#ffffff', 0.7), 1.4, { clip: b, blur: 0.5 }); }
  if (n) nightfall(P, [-14, -54, 38, 8], '#2c3a88', '#283a80', 0.72, 0.74);
});
const NODDERS = [[30, 0, 1, 1], [74, 1, -1, 0.86], [196, 0, 1, 0.9], [236, 1, 1, 1.06], [392, 1, -1, 1], [438, 0, -1, 0.84], [556, 0, 1, 1.08], [604, 1, 1, 0.9], [712, 0, -1, 1]];
const seed = () => piece('gl:seed:mid', [-10, -13, 10, 11], (P) => {
  P.detail(poly([[0, 0], ...cr([[-8, -5], [-5, -9.4], [0, -11], [5, -9.4], [8, -5]], false, 5)]), lin(0, -11, 0, 0, [[0, rgba('#ffffff', 0.7)], [1, rgba('#ffffff', 0.1)]]), { blur: 0.5 });
  for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.16 + (0.68 * i) / 5); P.stroke([[0, 0], [Math.cos(a) * 8.6, Math.sin(a) * 10.6]], rgba('#ffffff', 0.9), 0.8); }
  P.stroke([[0, 0], [0.4, 8]], '#c4b0dc', 0.9);
  P.detail(ell(0.4, 8.6, 1.1, 2), '#a88cc0');
});

// ---------- all of it ----------
const PEEP = [[58, 0, 0], [206, 2, 1], [330, 1, 1], [452, 3, 0], [590, 2, 1]];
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
  // a piece by day, the same by night laid over it as the night comes on
  const lit = (pc, ...r) => {
    if (night < 0.98) put(pc(0), ...r);
    if (night > 0.02) { ctx.save(); ctx.globalAlpha *= night; put(pc(1), ...r); ctx.restore(); }
  };
  // every tile of a layer in view: go(where it starts on the screen, which one it is)
  const tiled = (w, f, go) => { for (let k = Math.floor((cam.x * f - 100) / w); k * w - cam.x * f < width + 100; k++) go(k * w - cam.x * f, k); };
  put(sky(Math.ceil(width), glad), 0, 0, 1, height / 360);
  if (night > 0.01) {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, `rgba(40,40,112,${0.82 * night})`);
    g.addColorStop(0.6, `rgba(70,70,150,${0.74 * night})`);
    g.addColorStop(1, `rgba(92,88,164,${0.7 * night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    for (let k = 0; k < 22; k++) { const b = 0.4 + 0.6 * Math.abs(Math.sin(time * (0.4 + 0.5 * hash(k)) + k)); dot(ctx, mod(k * 83.7 - cam.x * 0.02, width), 8 + 170 * hash(k * 2.9), 0.8 + 0.7 * hash(k * 5), 0.8 + 0.7 * hash(k * 5), rgba('#fff8e0', b * night)); }
  }
  // mist, winding itself up as it goes over
  for (let k = 0; k < 4; k++) {
    const s = 0.8 + 0.5 * hash(k * 3.1);
    const x = mod(k * 270 + phase(map, `hushbell:wisp${k}`, time, (3 + 3 * hash(k)) * (1 + 6 * wind)) - cam.x * (0.02 + 0.03 * s), width + 460) - 180;
    const y = 34 + 88 * hash(k * 1.7 + 4) + rise * 0.04 + 5 * Math.sin(time * 0.2 + k);
    ctx.save();
    ctx.globalAlpha *= (0.5 + 0.2 * Math.sin(time * 0.13 + k * 2)) * (1 - 0.7 * night);
    put(wisp(k % 3), x, y, s, s, 0.04 * Math.sin(time * 0.17 + k));
    ctx.restore();
  }
  // ---- the pale hills, the trees two by two ----
  {
    const y = 236 + rise * F[1];
    tiled(FW, F[1], (x, k) => {
      for (const [i, [tx, d, kind, s]] of PAIRS.entries()) {
        if (x + tx < -100 || x + tx > width + 100) continue;
        const lean = 0.06 + 0.04 * Math.sin(time * 0.34 + Math.floor(i / 2) * 2.1 + k * 1.3);
        lit((n) => fartree(kind, n), x + tx, y + 8 + FLAND(tx), d * s, s, d * lean);
      }
      if (x < width && x > -FW) lit(farhill, x, y);
    });
  }
  // light, lying in the hollow between
  glow(ctx, width * 0.5, 262 + rise * 0.08, width * 0.62, glad ? '#ffe8c0' : '#fff4ec', 0.6 * (1 - 0.8 * night), 46);
  // ---- the next hill, and who lives on it ----
  {
    const y = 284 + rise * F[2];
    // (they look out when you've been still a moment; they duck as soon as you move)
    const shy = map.live?.shy ?? 0;
    tiled(MW, F[2], (x, k) => {
      PEEP.forEach(([px, kind, flip], i) => {
        const out = toward(map, `peep${k}:${i}`, glad ? 1 : shy > 0.5 + 0.9 * hash(k * 7 + i) ? 1 : 0, time, glad ? 0.8 : shy > 0.4 ? 0.7 : 3.4);
        if (x + px < -90 || x + px > width + 90) return;
        const e = out * out * (3 - 2 * out);
        const s = 0.74 + 0.22 * hash(k * 3 + i);
        lit((n) => peeper(mod(kind + k, 4), n), x + px, y + 12 + MLAND(px) + (1 - e) * 104 * s, flip ? -s : s, s, 0.05 * Math.sin(time * 0.7 + k + i * 2) + (glad ? 0.06 * Math.sin(time * 2.1 + i) : 0) + 0.12 * wind);
      });
      if (x < width && x > -MW) lit(midhill, x, y);
    });
  }
  glow(ctx, width * 0.4, 306 + rise * 0.14, width * 0.6, '#f6eeff', 0.34 * (1 - 0.8 * night), 34);
  // seeds going over, each under its own parasol
  for (let k = 0; k < 7; k++) {
    const x = mod(k * 137 + phase(map, `hushbell:seed${k}`, time, (7 + 7 * hash(k)) * (1 + 7 * wind)) - cam.x * 0.2, width + 40) - 20;
    const y = mod(300 * hash(k * 2.3) - time * (2 + 2 * hash(k * 5)) + 12 * Math.sin(time * 0.5 + k) + rise * 0.16, height + 30) - 15;
    ctx.save();
    ctx.globalAlpha *= 0.9 - 0.4 * night;
    put(seed(), x, y, 0.8 + 0.4 * hash(k * 7), undefined, 0.2 * Math.sin(time * 0.8 + k) + 0.3 * wind);
    ctx.restore();
  }
  // ---- the bank ----
  {
    const y = 296 + rise * F[3];
    if (y - 60 < height) tiled(BW, F[3], (x) => {
      for (const [nx, kind, d, s] of NODDERS) {
        if (x + nx < -50 || x + nx > width + 50) continue;
        // a ripple of nodding goes along: somebody has said something
        const r = Math.sin(time * 0.9 - (x + nx + cam.x * F[3]) * 0.011);
        lit((n) => nodder(kind, n), x + nx, y + 4 + BANK(nx), d * s, s, d * (0.05 + 0.2 * Math.max(0, r) ** 3) + 0.22 * wind);
      }
      if (x < width && x > -BW) lit(bank, x, y);
    });
  }
}
export const farPieces = () => [sky(640, false), sky(640, true), seed(), farhill(0), midhill(0), bank(0), nodder(0, 0), nodder(1, 0), ...[0, 1, 2].flatMap((k) => [wisp(k), fartree(k, 0)]), ...[0, 1, 2, 3].map((k) => peeper(k, 0))];
