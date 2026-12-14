// The heat field: the Mage's effects engine (2026-12-13, made from scratch with Fireball Golf, then
// used for every Mage move; the player: "come up with something u made in ur own", then of its first
// look, "a bit realistic for the game look").
//
// A body of fire (or frost, lightning, healing water) is a handful of soft round blobs laid into a
// small scratch picture, where they add up; the sum is then turned into colour through one ramp of
// clean flat bands, like the game's painted sprites: a pale heart, two bands of the element's
// colour, a soft ink rim that reads on a pale sky, and only a breath of glow outside. Blobs that
// touch melt into one shape and pull apart into round drops, so everything flows like a liquid: no
// spikes, nothing that pops.
// Over it, a few plain pieces in the same colours: rings, round beads, ribbons of light, floor light.

export const TAU = Math.PI * 2;
export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const smooth = (t) => {
  const u = clamp01(t);
  return u * u * (3 - 2 * u);
};
export const outCubic = (t) => 1 - (1 - clamp01(t)) ** 3;
export const outBack = (t, s = 1.9) => {
  const u = clamp01(t) - 1;
  return 1 + (s + 1) * u ** 3 + s * u ** 2;
};
export const rnd = (seed, i) => {
  const v = Math.sin(seed * 7919.13 + i * 127.1) * 43758.5453;
  return v - Math.floor(v);
};
const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${clamp01(a)})`;

// ---- The elements ----
// Each: its glow, its ink rim, two bands and its heart (for the field), and the same for the pieces.
export function element(glow, rim, deep, mid, heart) {
  const ramp = [
    [0, ...glow, 0],
    [0.2, ...glow, 0.12],
    [0.262, ...rim, 0.2],
    [0.285, ...rim, 1],
    [0.35, ...rim, 1],
    [0.375, ...deep, 1],
    [0.52, ...deep, 1],
    [0.545, ...mid, 1],
    [0.73, ...mid, 1],
    [0.755, ...heart, 1],
    [1, ...heart, 1],
  ];
  // The soft one (the player, of the Z string: "a bit of soft blurring cuz they are hard on the eyes"):
  // the same bands, each melting into the next, the ink rim only a deeper blush that fades out into
  // a halo, nothing with a hard edge.
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const softRamp = [
    [0, ...glow, 0],
    [0.1, ...glow, 0.07],
    [0.2, ...glow, 0.22],
    [0.27, ...mix(glow, rim, 0.55), 0.5],
    [0.33, ...mix(rim, deep, 0.45), 0.86],
    [0.4, ...deep, 1],
    [0.5, ...deep, 1],
    [0.6, ...mid, 1],
    [0.7, ...mid, 1],
    [0.82, ...heart, 1],
    [1, ...heart, 1],
  ];
  // The glass one (the player, of the Warrior's effects, 2026-12-14: "transparent and fluid"): tinted
  // water. See-through all the way, a thin deeper line at its edge like a drop's, its colour only a
  // wash over what is behind it, and a pale shine where it is thickest.
  const glassRamp = [
    [0, ...glow, 0],
    [0.16, ...glow, 0.05],
    [0.25, ...glow, 0.14],
    [0.29, ...mix(glow, rim, 0.7), 0.6],
    [0.33, ...mix(rim, deep, 0.5), 0.5],
    [0.4, ...deep, 0.3],
    [0.58, ...mix(deep, mid, 0.6), 0.3],
    [0.72, ...mid, 0.4],
    [0.84, ...mix(mid, heart, 0.7), 0.66],
    [0.93, ...heart, 0.85],
    [1, ...heart, 0.9],
  ];
  return { ramp, softRamp, glassRamp, lut: null, softLut: null, glassLut: null, glow, rim, deep, mid, heart };
}
export const FIRE = element([255, 160, 112], [222, 70, 104], [255, 132, 56], [255, 198, 70], [255, 246, 206]);
export const ICE = element([150, 206, 250], [96, 140, 226], [104, 178, 244], [176, 226, 255], [244, 252, 255]);
export const ZAP = element([150, 176, 255], [86, 104, 232], [88, 142, 255], [160, 214, 255], [248, 252, 255]);
// (The Warrior's: cold bright steel for her cuts, forge orange for a heavy blow, and plain floor dust.)
export const STEEL = element([150, 182, 240], [70, 96, 176], [98, 146, 232], [168, 208, 255], [255, 255, 255]);
export const FORGE = element([255, 190, 124], [208, 104, 76], [255, 156, 72], [255, 214, 124], [255, 250, 228]);
export const DUST = element([222, 208, 196], [156, 134, 136], [200, 182, 172], [234, 222, 210], [251, 247, 240]);
// (A storm cloud: lilac greys with a pale top, for the Lightning Rod's.)
export const STORM = element([176, 176, 226], [104, 100, 178], [146, 150, 208], [204, 210, 244], [246, 248, 255]);
export const HEAL = element([140, 232, 210], [40, 150, 160], [84, 208, 190], [176, 246, 226], [246, 255, 250]);

function lutOf(E, crisp) {
  const key = crisp === 'glass' ? 'glassLut' : crisp ? 'lut' : 'softLut';
  if (E[key]) return E[key];
  const L = new Uint8ClampedArray(256 * 4);
  const R = crisp === 'glass' ? E.glassRamp : crisp ? E.ramp : E.softRamp;
  for (let i = 0; i < 256; i++) {
    const h = i / 255;
    let k = 1;
    while (k < R.length - 1 && R[k][0] < h) k++;
    const a = R[k - 1];
    const b = R[k];
    const t = clamp01((h - a[0]) / (b[0] - a[0]));
    L[i * 4] = lerp(a[1], b[1], t);
    L[i * 4 + 1] = lerp(a[2], b[2], t);
    L[i * 4 + 2] = lerp(a[3], b[3], t);
    L[i * 4 + 3] = lerp(a[4], b[4], t) * 255;
  }
  E[key] = L;
  return L;
}
// How a blob's heat falls away from its heart (by distance squared, 0 at the heart to 1 at its rim):
// full, then smoothly down to nothing.
const FALL = new Float32Array(258);
{
  const stops = [[0, 1], [0.2, 0.92], [0.4, 0.7], [0.6, 0.4], [0.8, 0.13], [1, 0]];
  for (let i = 0; i < 258; i++) {
    const d = Math.min(1, Math.sqrt(i / 256));
    let k = 1;
    while (k < stops.length - 1 && stops[k][0] < d) k++;
    const [d0, f0] = stops[k - 1];
    const [d1, f1] = stops[k];
    FALL[i] = f0 + (f1 - f0) * clamp01((d - d0) / (d1 - d0));
  }
}
let FIELD = null;
let FC = null;
let HEAT = new Float32Array(1 << 14);
// Draws one body from its blobs, each [x, y, radius, heat, radius up and down (if not round)], in
// the element `E`'s colours. `crisp` for clean hard bands (Fireball Golf), 'glass' for see-through
// tinted water (the Warrior's); otherwise the soft look.
// (The heat is summed here in plain numbers and painted once: reading a picture back from the screen
// card for every body cost a millisecond each, and a finisher draws sixteen a frame.)
export function field(ctx, blobs, E = FIRE, alpha = 1, crisp = false) {
  let x0 = 1e9;
  let y0 = 1e9;
  let x1 = -1e9;
  let y1 = -1e9;
  let n = 0;
  for (const b of blobs) {
    const rx = b[2];
    const ry = b[4] ?? rx;
    if (!(rx > 0.3) || !(ry > 0.3) || !(b[3] > 0)) continue;
    n++;
    x0 = Math.min(x0, b[0] - rx);
    x1 = Math.max(x1, b[0] + rx);
    y0 = Math.min(y0, b[1] - ry);
    y1 = Math.max(y1, b[1] + ry);
  }
  if (!n || alpha <= 0) return;
  // (No pictures to draw on, as in the tests: plain soft discs.)
  if (typeof document === 'undefined' || typeof ImageData === 'undefined' || !ctx.getTransform || !ctx.drawImage) {
    for (const b of blobs) if (b[2] > 0.3 && b[3] > 0) soft(ctx, b[0], b[1], b[2], E.deep, 0.6 * alpha * b[3]);
    return;
  }
  x0 = Math.floor(x0) - 1;
  y0 = Math.floor(y0) - 1;
  const w = Math.ceil(x1 - x0) + 2;
  const h = Math.ceil(y1 - y0) + 2;
  const m = ctx.getTransform();
  let k = Math.min(crisp === true ? 2.5 : crisp ? 2 : 1.6, Math.max(1, Math.hypot(m.a, m.b)));
  if (w * h * k * k > 600000) k = Math.sqrt(600000 / (w * h));
  const W = Math.max(2, Math.ceil(w * k));
  const H = Math.max(2, Math.ceil(h * k));
  const N = W * H;
  if (HEAT.length < N) HEAT = new Float32Array(N + (N >> 1));
  const heat = HEAT;
  heat.fill(0, 0, N);
  for (const b of blobs) {
    const brx = b[2];
    const bry = b[4] ?? brx;
    if (!(brx > 0.3) || !(bry > 0.3) || !(b[3] > 0)) continue;
    const hot = Math.min(1, b[3]);
    const cx = (b[0] - x0) * k;
    const cy = (b[1] - y0) * k;
    const irx = 1 / (brx * k);
    const iry = 1 / (bry * k);
    const xa = Math.max(0, Math.floor(cx - brx * k));
    const xb = Math.min(W - 1, Math.ceil(cx + brx * k));
    const ya = Math.max(0, Math.floor(cy - bry * k));
    const yb = Math.min(H - 1, Math.ceil(cy + bry * k));
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5 - cy) * iry;
      const dy2 = dy * dy;
      if (dy2 >= 1) continue;
      const row = py * W;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5 - cx) * irx;
        const d2 = dx * dx + dy2;
        if (d2 < 1) heat[row + px] += hot * FALL[(d2 * 256) | 0];
      }
    }
  }
  const img = new ImageData(W, H);
  const d = img.data;
  const L = lutOf(E, crisp);
  for (let i = 0; i < N; i++) {
    const v = heat[i];
    if (v < 0.004) continue;
    const j = (v >= 1 ? 255 : (v * 255) | 0) * 4;
    const o = i * 4;
    d[o] = L[j];
    d[o + 1] = L[j + 1];
    d[o + 2] = L[j + 2];
    d[o + 3] = L[j + 3];
  }
  if (!FIELD) {
    FIELD = document.createElement('canvas');
    FC = FIELD.getContext('2d');
  }
  if (FIELD.width < W) FIELD.width = W;
  if (FIELD.height < H) FIELD.height = H;
  FC.putImageData(img, 0, 0);
  const sm = ctx.imageSmoothingEnabled;
  const ga = ctx.globalAlpha;
  ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha = ga * alpha;
  ctx.drawImage(FIELD, 0, 0, W, H, x0, y0, W / k, H / k);
  ctx.globalAlpha = ga;
  ctx.imageSmoothingEnabled = sm;
}

// ---- The small pieces ----
export function soft(ctx, x, y, r, col, a) {
  if (a <= 0 || r <= 0.3) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, css(col, a));
  g.addColorStop(1, css(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}
// The element's light lying on the floor.
export function pool(ctx, x, y, rx, a, E = FIRE) {
  if (a <= 0 || rx <= 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.2);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, css(E.mid, a));
  g.addColorStop(0.55, css(E.glow, a * 0.5));
  g.addColorStop(1, css(E.glow, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}
// A ring of light: the rim colour under the bright band under the heart's.
export function ring(ctx, x, y, rx, ry, w, a, E = FIRE, rot = 0, from = 0, to = TAU, crisp = false) {
  if (a <= 0 || rx <= 0.5) return;
  const ga = ctx.globalAlpha;
  ctx.lineCap = 'round';
  for (const [lw, col, al] of crisp ? [[w * 2.6, E.rim, 0.32], [w * 1.3, E.mid, 0.9], [w * 0.5, E.heart, 1]] : [[w * 4.4, E.glow, 0.16], [w * 2.8, E.deep, 0.26], [w * 1.5, E.mid, 0.6], [w * 0.6, E.heart, 0.8]]) {
    ctx.globalAlpha = ga * a * al;
    ctx.strokeStyle = css(col);
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, Math.max(0.5, ry), rot, from, to);
    ctx.stroke();
  }
  ctx.globalAlpha = ga;
}
// A round glowing bead (never a speck): a body in the element's colour, a pale heart.
export function bead(ctx, x, y, r, a = 1, E = FIRE, crisp = false) {
  if (r < 0.4 || a <= 0) return;
  const ga = ctx.globalAlpha;
  ctx.globalAlpha = ga * clamp01(a);
  if (!crisp) {
    // (Soft: a pale heart melting out through its colour into a halo.)
    const R = r * 1.9;
    const g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, css(E.heart));
    g.addColorStop(0.26, css(E.mid));
    g.addColorStop(0.5, css(E.deep, 0.85));
    g.addColorStop(0.72, css(E.glow, 0.3));
    g.addColorStop(1, css(E.glow, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, R, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = ga;
    return;
  }
  ctx.fillStyle = css(E.deep);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = css(E.heart);
  ctx.beginPath();
  ctx.arc(x - r * 0.12, y - r * 0.14, r * 0.58, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = ga;
}
// A ribbon of light through `pts`: a soft band `w0` wide at its fattest, thinned by `taper(s)` along
// it (0 to 1), three layers.
export function streamer(ctx, pts, w0, taper, a = 1, E = FIRE) {
  const n = pts.length;
  if (w0 <= 0.3 || a <= 0 || n < 3) return;
  const nor = [];
  for (let i = 0; i < n; i++) {
    const p = pts[Math.max(0, i - 1)];
    const z = pts[Math.min(n - 1, i + 1)];
    const d = Math.hypot(z[0] - p[0], z[1] - p[1]) || 1;
    nor.push([-(z[1] - p[1]) / d, (z[0] - p[0]) / d, w0 * 0.5 * taper(i / (n - 1))]);
  }
  const ga = ctx.globalAlpha;
  for (const [col, ws, al] of [[E.deep, 1, 0.6], [E.mid, 0.62, 0.95], [E.heart, 0.28, 1]]) {
    ctx.globalAlpha = ga * a * al;
    ctx.fillStyle = css(col);
    ctx.beginPath();
    for (let i = 0; i < n; i++) ctx[i ? 'lineTo' : 'moveTo'](pts[i][0] + nor[i][0] * nor[i][2] * ws, pts[i][1] + nor[i][1] * nor[i][2] * ws);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(pts[i][0] - nor[i][0] * nor[i][2] * ws, pts[i][1] - nor[i][1] * nor[i][2] * ws);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = ga;
}
// A lick of flame standing at (x, y): blobs climbing a swaying path, shrinking as they go, one after
// another without a break.
export function lick(blobs, x, y, h, r, u, ph, n = 5, rate = 1.5) {
  if (r <= 0.4) return;
  for (let i = 0; i < n; i++) {
    const q = (u * rate + i / n + ph) % 1;
    const sway = Math.sin(q * 4.2 + u * 3.1 + ph * 9) * r * 0.6 * q;
    blobs.push([x + sway, y - q * h, r * (1 - q) ** 0.75 + 0.2, 0.74 - 0.3 * q]);
  }
}
// Blobs strung along a path (`pts`, a point every few px), `r(s)` fat and `heat(s)` hot along it (s 0
// to 1): a tail, a bolt, a stream.
export function strand(blobs, pts, r, heat) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const s = n > 1 ? i / (n - 1) : 0;
    const rr = r(s);
    if (rr > 0.3) blobs.push([pts[i][0], pts[i][1], rr, heat(s)]);
  }
}
// Where an effect has been, kept on it in world px (so a moving camera never smears it): the newest
// first, at most `keep` points, a new one only once it has moved.
export function pathOf(f, wx, wy, keep = 14) {
  const tr = (f.fpath ??= []);
  const z = tr[0];
  if (!z || Math.hypot(z[0] - wx, z[1] - wy) > 1.5) {
    tr.unshift([wx, wy]);
    if (tr.length > keep) tr.length = keep;
  }
  return tr;
}
